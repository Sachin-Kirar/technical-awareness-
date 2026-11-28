import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  convertSlotToIsoRange,
  formatCalendarDate,
  type StoredBooking,
} from './scheduling';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/gmail.send',
] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of WORKSPACE_SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({ prompt: 'consent' });

// Keep access token strictly in memory (never localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export function initGoogleAuth(
  onAuthReady?: (user: User, token: string) => void,
  onSignedOut?: () => void,
) {
  return onAuthStateChanged(auth, (user) => {
    if (user && cachedAccessToken) {
      onAuthReady?.(user, cachedAccessToken);
    } else if (!user && !isSigningIn) {
      cachedAccessToken = null;
      onSignedOut?.();
    }
  });
}

export async function signInWithGoogleWorkspace(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google sign-in did not return an access token.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getCachedAccessToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogleWorkspace(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}

export async function createGoogleMeetCalendarEvent(
  accessToken: string,
  booking: StoredBooking,
): Promise<{ eventId: string; htmlLink: string; meetLink: string }> {
  const { startLocal, endLocal } = convertSlotToIsoRange(booking.date, booking.timeSlot);
  const descriptionParts = [
    `Reference: ${booking.bookingRef}`,
    `Program: ${booking.serviceTitle}`,
    `Attendee: ${booking.name} (${booking.email})`,
  ];
  if (booking.notes) {
    descriptionParts.push(`Notes: ${booking.notes}`);
  }

  const payload = {
    summary: `Technical Awareness: ${booking.serviceTitle} Consultation`,
    description: descriptionParts.join('\n'),
    start: {
      dateTime: startLocal,
      timeZone: booking.timezone,
    },
    end: {
      dateTime: endLocal,
      timeZone: booking.timezone,
    },
    attendees: [{ email: booking.email, displayName: booking.name }],
    conferenceData: {
      createRequest: {
        requestId: `${booking.bookingRef}-${Date.now()}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    },
  };

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || 'Failed to create Google Calendar event.');
  }

  const created = await res.json();
  const meetEntry = created?.conferenceData?.entryPoints?.find(
    (ep: { entryPointType?: string; uri?: string }) => ep.entryPointType === 'video',
  );
  return {
    eventId: created.id || '',
    htmlLink: created.htmlLink || '',
    meetLink: created.hangoutLink || meetEntry?.uri || '',
  };
}

export async function rescheduleGoogleMeetCalendarEvent(
  accessToken: string,
  eventId: string,
  booking: StoredBooking,
): Promise<{ htmlLink: string; meetLink: string }> {
  const { startLocal, endLocal } = convertSlotToIsoRange(booking.date, booking.timeSlot);
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}?sendUpdates=all`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        start: { dateTime: startLocal, timeZone: booking.timezone },
        end: { dateTime: endLocal, timeZone: booking.timezone },
      }),
    },
  );

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || 'Failed to reschedule Google Calendar event.');
  }

  const updated = await res.json();
  return {
    htmlLink: updated.htmlLink || '',
    meetLink: updated.hangoutLink || booking.meetLink || '',
  };
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function sendBookingConfirmationEmail(
  accessToken: string,
  booking: StoredBooking,
  options: { meetLink?: string; isReschedule?: boolean } = {},
): Promise<void> {
  const dateLabel = formatCalendarDate(booking.date).fullLabel;
  const subject = options.isReschedule
    ? `Rescheduled: ${booking.serviceTitle} Consultation (${booking.bookingRef})`
    : `Confirmed: ${booking.serviceTitle} Consultation (${booking.bookingRef})`;

  const lines = [
    `To: ${booking.email}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'MIME-Version: 1.0',
    '',
    `Hi ${booking.name},`,
    '',
    options.isReschedule
      ? 'Your Technical Awareness consultation has been rescheduled.'
      : 'Your Technical Awareness consultation is confirmed.',
    '',
    `Reference: ${booking.bookingRef}`,
    `Program: ${booking.serviceTitle}`,
    `Date & Time: ${dateLabel} at ${booking.timeSlot} (${booking.timezone})`,
    options.meetLink ? `Google Meet Link: ${options.meetLink}` : 'Meeting Format: Google Meet Video Room',
    '',
    'See you on the call,',
    'Technical Awareness',
  ];

  const raw = toBase64Url(lines.join('\r\n'));

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || 'Failed to send confirmation email via Gmail.');
  }
}
