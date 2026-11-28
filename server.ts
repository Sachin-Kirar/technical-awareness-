import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import {
  TIMEZONES,
  getAvailableSlotsForDate,
  getBookableDates,
  getUtcDateString,
  isSlotConflict,
  isValidIsoDate,
  validateBookingInput,
  validateLeadInput,
  validateRescheduleInput,
  type StoredBooking,
} from './src/utils/scheduling.ts';
import { getServiceBySlug } from './src/data/services.ts';

dotenv.config();

interface StoredLead {
  id: string;
  name: string;
  email: string;
  serviceInterest: string;
  website?: string;
  createdAt: string;
}

interface DataStore {
  leads: StoredLead[];
  bookings: StoredBooking[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

// Security: verify resolved file path remains strictly inside DATA_DIR
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path resolution');
}

function getDefaultBookings(): StoredBooking[] {
  const upcoming = getBookableDates(getUtcDateString(new Date()), 4);
  const firstDay = upcoming[0]?.date ?? '2026-11-30';
  const secondDay = upcoming[1]?.date ?? '2026-12-01';
  return [
    {
      id: 'seed-1',
      bookingRef: 'TA-1042',
      name: 'Elena Rostova',
      email: 'elena@vervedental.example',
      serviceSlug: 'seo',
      serviceTitle: 'SEO Mastery & Organic Search',
      date: firstDay,
      timeSlot: '12:00 PM',
      timezone: 'America/New_York',
      notes: 'Site architecture review',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-2',
      bookingRef: 'TA-1043',
      name: 'Marcus Vance',
      email: 'marcus@atlashvac.example',
      serviceSlug: 'google-ads',
      serviceTitle: 'Google Ads Engineering',
      date: secondDay,
      timeSlot: '02:00 PM',
      timezone: 'America/New_York',
      notes: 'Search campaign budget split',
      createdAt: new Date().toISOString(),
    },
  ];
}

function readStore(): DataStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: DataStore = {
        leads: [],
        bookings: getDefaultBookings(),
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DataStore>;
    return {
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch {
    return { leads: [], bookings: getDefaultBookings() };
  }
}

function writeStore(store: DataStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'technical-awareness' });
  });

  app.get('/api/availability', (req: Request, res: Response) => {
    const todayStr = getUtcDateString(new Date());
    const bookableDates = getBookableDates(todayStr, 12);
    const requestedDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    const excludeBookingRef = typeof req.query.excludeRef === 'string' ? req.query.excludeRef.trim() : undefined;
    const activeDate = isValidIsoDate(requestedDate)
      ? requestedDate
      : (bookableDates[0]?.date ?? todayStr);

    const store = readStore();
    const slots = getAvailableSlotsForDate(activeDate, store.bookings, excludeBookingRef);

    const dateCounts = bookableDates.map((d) => {
      const daySlots = getAvailableSlotsForDate(d.date, store.bookings, excludeBookingRef);
      return {
        ...d,
        openCount: daySlots.filter((s) => s.available).length,
      };
    });

    res.json({
      date: activeDate,
      slots,
      dates: dateCounts,
      timezones: TIMEZONES,
    });
  });

  app.post('/api/leads', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const input = {
      name: typeof body.name === 'string' ? body.name : '',
      email: typeof body.email === 'string' ? body.email : '',
      serviceInterest: typeof body.serviceInterest === 'string' ? body.serviceInterest : '',
      website: typeof body.website === 'string' ? body.website : '',
    };

    const validation = validateLeadInput(input);
    if (!validation.valid) {
      res.status(400).json({ ok: false, errors: validation.errors });
      return;
    }

    const store = readStore();
    const normalizedEmail = input.email.trim().toLowerCase();
    const existingIndex = store.leads.findIndex((l) => l.email === normalizedEmail);
    const leadRecord: StoredLead = {
      id: existingIndex >= 0 ? store.leads[existingIndex].id : crypto.randomUUID(),
      name: input.name.trim(),
      email: normalizedEmail,
      serviceInterest: input.serviceInterest.trim(),
      website: input.website.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      store.leads[existingIndex] = leadRecord;
    } else {
      store.leads.push(leadRecord);
    }
    writeStore(store);

    res.status(201).json({
      ok: true,
      lead: {
        id: leadRecord.id,
        name: leadRecord.name,
        email: leadRecord.email,
        serviceInterest: leadRecord.serviceInterest,
      },
      message: 'Playbook sent and advisory profile saved.',
    });
  });

  app.post('/api/bookings', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const todayStr = getUtcDateString(new Date());
    const input = {
      name: typeof body.name === 'string' ? body.name : '',
      email: typeof body.email === 'string' ? body.email : '',
      phone: typeof body.phone === 'string' ? body.phone : '',
      serviceSlug: typeof body.serviceSlug === 'string' ? body.serviceSlug : '',
      date: typeof body.date === 'string' ? body.date : '',
      timeSlot: typeof body.timeSlot === 'string' ? body.timeSlot : '',
      timezone: typeof body.timezone === 'string' ? body.timezone : '',
      notes: typeof body.notes === 'string' ? body.notes : '',
    };

    const validation = validateBookingInput(input, todayStr);
    if (!validation.valid) {
      res.status(400).json({ ok: false, errors: validation.errors });
      return;
    }

    const service = getServiceBySlug(input.serviceSlug.trim());
    const serviceTitle = service ? service.name : 'General Digital Growth Strategy';
    const store = readStore();

    if (isSlotConflict(input.date.trim(), input.timeSlot.trim(), store.bookings)) {
      res.status(409).json({
        ok: false,
        errors: {
          timeSlot: 'That time slot was just reserved. Please pick another open time.',
        },
      });
      return;
    }

    const bookingRef = `TA-${crypto.randomInt(2000, 9999)}`;
    const newBooking: StoredBooking = {
      id: crypto.randomUUID(),
      bookingRef,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim() || undefined,
      serviceSlug: service ? service.slug : 'general-strategy',
      serviceTitle,
      date: input.date.trim(),
      timeSlot: input.timeSlot.trim(),
      timezone: input.timezone.trim(),
      notes: input.notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    store.bookings.push(newBooking);

    if (!store.leads.some((l) => l.email === newBooking.email)) {
      store.leads.push({
        id: crypto.randomUUID(),
        name: newBooking.name,
        email: newBooking.email,
        serviceInterest: newBooking.serviceSlug,
        createdAt: new Date().toISOString(),
      });
    }

    writeStore(store);

    res.status(201).json({
      ok: true,
      booking: newBooking,
    });
  });

  app.patch('/api/bookings/:bookingRef', (req: Request, res: Response) => {
    const bookingRef = String(req.params.bookingRef || '').trim();
    if (!/^TA-\d{4}$/.test(bookingRef)) {
      res.status(400).json({ ok: false, message: 'Invalid booking reference.' });
      return;
    }

    const body = req.body ?? {};
    const todayStr = getUtcDateString(new Date());
    const input = {
      date: typeof body.date === 'string' ? body.date : '',
      timeSlot: typeof body.timeSlot === 'string' ? body.timeSlot : '',
      timezone: typeof body.timezone === 'string' ? body.timezone : '',
    };

    const validation = validateRescheduleInput(input, todayStr);
    if (!validation.valid) {
      res.status(400).json({ ok: false, errors: validation.errors });
      return;
    }

    const store = readStore();
    const index = store.bookings.findIndex((b) => b.bookingRef === bookingRef);
    if (index < 0) {
      res.status(404).json({ ok: false, message: 'Booking not found.' });
      return;
    }

    if (isSlotConflict(input.date.trim(), input.timeSlot.trim(), store.bookings, bookingRef)) {
      res.status(409).json({
        ok: false,
        errors: {
          timeSlot: 'That time slot is already booked. Please choose another open time.',
        },
      });
      return;
    }

    const updated: StoredBooking = {
      ...store.bookings[index],
      date: input.date.trim(),
      timeSlot: input.timeSlot.trim(),
      timezone: input.timezone.trim(),
      updatedAt: new Date().toISOString(),
    };

    store.bookings[index] = updated;
    writeStore(store);

    res.json({ ok: true, booking: updated });
  });

  app.patch('/api/bookings/:bookingRef/sync', (req: Request, res: Response) => {
    const bookingRef = String(req.params.bookingRef || '').trim();
    if (!/^TA-\d{4}$/.test(bookingRef)) {
      res.status(400).json({ ok: false, message: 'Invalid booking reference.' });
      return;
    }

    const body = req.body ?? {};
    const store = readStore();
    const index = store.bookings.findIndex((b) => b.bookingRef === bookingRef);
    if (index < 0) {
      res.status(404).json({ ok: false, message: 'Booking not found.' });
      return;
    }

    const current = store.bookings[index];
    const updated: StoredBooking = {
      ...current,
      googleEventId:
        typeof body.googleEventId === 'string' ? body.googleEventId.slice(0, 200) : current.googleEventId,
      meetLink:
        typeof body.meetLink === 'string' && /^https:\/\/meet\.google\.com\//.test(body.meetLink)
          ? body.meetLink
          : current.meetLink,
      googleHtmlLink:
        typeof body.googleHtmlLink === 'string' && /^https:\/\/(www\.)?google\.com\/calendar\//.test(body.googleHtmlLink)
          ? body.googleHtmlLink
          : current.googleHtmlLink,
      emailSentAt:
        typeof body.emailSentAt === 'string' ? body.emailSentAt.slice(0, 64) : current.emailSentAt,
      updatedAt: new Date().toISOString(),
    };

    store.bookings[index] = updated;
    writeStore(store);
    res.json({ ok: true, booking: updated });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Technical Awareness server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
