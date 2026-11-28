export const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number];

export interface TimezoneOption {
  value: string;
  label: string;
}

export const TIMEZONES: TimezoneOption[] = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
];

export interface BookableDate {
  date: string; // YYYY-MM-DD
  weekdayShort: string;
  monthShort: string;
  dayNum: string;
  fullLabel: string;
}

export interface LeadInput {
  name: string;
  email: string;
  serviceInterest: string;
  website?: string;
}

export interface BookingInput {
  name: string;
  email: string;
  phone?: string;
  serviceSlug: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  timezone: string;
  notes?: string;
}

export interface RescheduleInput {
  date: string;
  timeSlot: string;
  timezone: string;
}

export interface StoredBooking {
  id: string;
  bookingRef: string;
  name: string;
  email: string;
  phone?: string;
  serviceSlug: string;
  serviceTitle: string;
  date: string;
  timeSlot: string;
  timezone: string;
  notes?: string;
  googleEventId?: string;
  meetLink?: string;
  googleHtmlLink?: string;
  emailSentAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 160) return false;
  return EMAIL_REGEX.test(trimmed);
}

export function isValidIsoDate(dateStr: string): boolean {
  if (!ISO_DATE_REGEX.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function getUtcDateString(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatCalendarDate(dateStr: string): BookableDate {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayIndex = dt.getUTCDay();
  const monthIndex = dt.getUTCMonth();
  const dayNum = String(dt.getUTCDate());
  return {
    date: dateStr,
    weekdayShort: WEEKDAYS[dayIndex],
    monthShort: MONTHS[monthIndex],
    dayNum,
    fullLabel: `${WEEKDAYS_FULL[dayIndex]}, ${MONTHS[monthIndex]} ${dayNum}, ${y}`,
  };
}

export function getBookableDates(startDateStr: string, count = 10): BookableDate[] {
  if (!isValidIsoDate(startDateStr) || count <= 0) return [];
  const [y, m, d] = startDateStr.split('-').map(Number);
  const cursor = new Date(Date.UTC(y, m - 1, d));
  const results: BookableDate[] = [];

  let guard = 0;
  while (results.length < count && guard < 45) {
    const dayOfWeek = cursor.getUTCDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      results.push(formatCalendarDate(getUtcDateString(cursor)));
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }

  return results;
}

export function isSlotConflict(
  dateStr: string,
  timeSlot: string,
  existingBookings: ReadonlyArray<Pick<StoredBooking, 'date' | 'timeSlot'> & { bookingRef?: string }>,
  excludeBookingRef?: string,
): boolean {
  return existingBookings.some(
    (b) =>
      b.date === dateStr &&
      b.timeSlot === timeSlot &&
      (!excludeBookingRef || b.bookingRef !== excludeBookingRef),
  );
}

export function getAvailableSlotsForDate(
  dateStr: string,
  existingBookings: ReadonlyArray<Pick<StoredBooking, 'date' | 'timeSlot'> & { bookingRef?: string }>,
  excludeBookingRef?: string,
): Array<{ slot: TimeSlot; available: boolean }> {
  return TIME_SLOTS.map((slot) => ({
    slot,
    available: !isSlotConflict(dateStr, slot, existingBookings, excludeBookingRef),
  }));
}

export function validateLeadInput(input: LeadInput): ValidationResult {
  const errors: Record<string, string> = {};
  const name = (input.name || '').trim();
  const email = (input.email || '').trim();
  const serviceInterest = (input.serviceInterest || '').trim();
  const website = (input.website || '').trim();

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid work or personal email address.';
  }
  if (!serviceInterest) {
    errors.serviceInterest = 'Please select a topic you want to learn or improve.';
  }
  if (website.length > 200) {
    errors.website = 'Website URL must be under 200 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRescheduleInput(
  input: RescheduleInput,
  minDateStr?: string,
): ValidationResult {
  const errors: Record<string, string> = {};
  const date = (input.date || '').trim();
  const timeSlot = (input.timeSlot || '').trim();
  const timezone = (input.timezone || '').trim();

  if (!isValidIsoDate(date)) {
    errors.date = 'Please select a valid consultation date.';
  } else {
    const [y, m, d] = date.split('-').map(Number);
    const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (day === 0 || day === 6) {
      errors.date = 'Consultations run Monday through Friday. Please select a weekday.';
    }
    if (minDateStr && isValidIsoDate(minDateStr) && date < minDateStr) {
      errors.date = 'Please choose today or an upcoming date.';
    }
  }
  if (!TIME_SLOTS.includes(timeSlot as TimeSlot)) {
    errors.timeSlot = 'Please select an available 30-minute time slot.';
  }
  if (!timezone) {
    errors.timezone = 'Please select your timezone.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateBookingInput(
  input: BookingInput,
  minDateStr?: string,
): ValidationResult {
  const base = validateRescheduleInput(
    { date: input.date, timeSlot: input.timeSlot, timezone: input.timezone },
    minDateStr,
  );
  const errors: Record<string, string> = { ...base.errors };
  const name = (input.name || '').trim();
  const email = (input.email || '').trim();
  const serviceSlug = (input.serviceSlug || '').trim();

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Please enter your full name.';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address for your Google Meet invite.';
  }
  if (!serviceSlug) {
    errors.serviceSlug = 'Please choose a consultation topic.';
  }
  if (input.notes && input.notes.trim().length > 600) {
    errors.notes = 'Consultation notes must be 600 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parseTimeSlotTo24h(timeSlot: string): { hours: number; minutes: number } {
  const match = /^(\d{2}):(\d{2})\s(AM|PM)$/.exec(timeSlot);
  if (!match) return { hours: 9, minutes: 0 };
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3];
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return { hours, minutes };
}

export function convertSlotToIsoRange(
  dateStr: string,
  timeSlot: string,
): { startLocal: string; endLocal: string; startCompact: string; endCompact: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const { hours, minutes } = parseTimeSlotTo24h(timeSlot);
  const pad = (n: number) => String(n).padStart(2, '0');

  const endMinutesTotal = hours * 60 + minutes + 30;
  const endHours = Math.floor(endMinutesTotal / 60);
  const endMinutes = endMinutesTotal % 60;

  const dateCompact = `${y}${pad(m)}${pad(d)}`;
  return {
    startLocal: `${dateStr}T${pad(hours)}:${pad(minutes)}:00`,
    endLocal: `${dateStr}T${pad(endHours)}:${pad(endMinutes)}:00`,
    startCompact: `${dateCompact}T${pad(hours)}${pad(minutes)}00`,
    endCompact: `${dateCompact}T${pad(endHours)}${pad(endMinutes)}00`,
  };
}

export function buildGoogleCalendarUrl(
  booking: Pick<
    StoredBooking,
    'bookingRef' | 'name' | 'email' | 'serviceTitle' | 'date' | 'timeSlot' | 'timezone' | 'notes' | 'meetLink'
  >,
): string {
  const { startCompact, endCompact } = convertSlotToIsoRange(booking.date, booking.timeSlot);
  const title = `Technical Awareness: ${booking.serviceTitle} Consultation`;
  const detailsLines = [
    `Reference: ${booking.bookingRef}`,
    `Attendee: ${booking.name} (${booking.email})`,
    `Program: ${booking.serviceTitle}`,
    booking.meetLink ? `Google Meet: ${booking.meetLink}` : 'Video Meeting: Google Meet (add conferencing when saving)',
  ];
  if (booking.notes) {
    detailsLines.push(`Notes: ${booking.notes}`);
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${startCompact}/${endCompact}`,
    ctz: booking.timezone,
    details: detailsLines.join('\n'),
    location: booking.meetLink || 'Google Meet',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildMailtoConfirmationUrl(
  booking: Pick<
    StoredBooking,
    'bookingRef' | 'name' | 'email' | 'serviceTitle' | 'date' | 'timeSlot' | 'timezone' | 'meetLink'
  >,
  isReschedule = false,
): string {
  const formattedDate = formatCalendarDate(booking.date).fullLabel;
  const subject = isReschedule
    ? `Rescheduled Consultation (${booking.bookingRef}): ${booking.serviceTitle}`
    : `Consultation Confirmed (${booking.bookingRef}): ${booking.serviceTitle}`;

  const bodyLines = [
    `Hi ${booking.name},`,
    '',
    isReschedule
      ? `Your Technical Awareness consultation has been rescheduled.`
      : `Your Technical Awareness consultation is confirmed.`,
    '',
    `Reference: ${booking.bookingRef}`,
    `Program: ${booking.serviceTitle}`,
    `Date & Time: ${formattedDate} at ${booking.timeSlot} (${booking.timezone})`,
    booking.meetLink ? `Google Meet Link: ${booking.meetLink}` : `Meeting Format: Google Meet Strategy Session`,
    '',
    'Best regards,',
    'Technical Awareness',
  ];

  const params = new URLSearchParams({
    subject,
    body: bodyLines.join('\n'),
  });
  return `mailto:${encodeURIComponent(booking.email)}?${params.toString().replace(/\+/g, '%20')}`;
}
