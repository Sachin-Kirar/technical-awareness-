import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  RefreshCw,
  Video,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { SERVICES } from '../data/services';
import {
  TIMEZONES,
  buildGoogleCalendarUrl,
  buildMailtoConfirmationUrl,
  formatCalendarDate,
  getBookableDates,
  getUtcDateString,
  validateBookingInput,
  validateRescheduleInput,
  type BookableDate,
  type StoredBooking,
} from '../utils/scheduling';
import {
  createGoogleMeetCalendarEvent,
  getCachedAccessToken,
  initGoogleAuth,
  rescheduleGoogleMeetCalendarEvent,
  sendBookingConfirmationEmail,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
} from '../utils/googleWorkspace';

interface DateWithCount extends BookableDate {
  openCount: number;
}

interface SlotAvailability {
  slot: string;
  available: boolean;
}

interface BookingCalendarProps {
  defaultServiceSlug?: string;
  prefilledLead?: {
    name: string;
    email: string;
    serviceInterest: string;
  } | null;
}

export function BookingCalendar({
  defaultServiceSlug = 'seo',
  prefilledLead,
}: BookingCalendarProps) {
  const fallbackDates = getBookableDates(getUtcDateString(new Date()), 12).map((d) => ({
    ...d,
    openCount: 6,
  }));

  const [dates, setDates] = useState<DateWithCount[]>(fallbackDates);
  const [selectedDate, setSelectedDate] = useState<string>(fallbackDates[0]?.date ?? '');
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [timezone, setTimezone] = useState<string>('America/New_York');
  const [serviceSlug, setServiceSlug] = useState<string>(defaultServiceSlug);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [loadingSlots, setLoadingSlots] = useState<boolean>(true);
  const [availabilityError, setAvailabilityError] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<StoredBooking | null>(null);
  const [wasRescheduled, setWasRescheduled] = useState<boolean>(false);

  // Reschedule mode state
  const [rescheduleOpen, setRescheduleOpen] = useState<boolean>(false);
  const [rescheduleDate, setRescheduleDate] = useState<string>('');
  const [rescheduleSlot, setRescheduleSlot] = useState<string>('');
  const [rescheduleTimezone, setRescheduleTimezone] = useState<string>('America/New_York');
  const [rescheduleSlots, setRescheduleSlots] = useState<SlotAvailability[]>([]);
  const [loadingRescheduleSlots, setLoadingRescheduleSlots] = useState<boolean>(false);
  const [rescheduleErrors, setRescheduleErrors] = useState<Record<string, string>>({});
  const [rescheduling, setRescheduling] = useState<boolean>(false);

  // Google Workspace Auth & Confirmation Dialog state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(() => getCachedAccessToken());
  const [signingInGoogle, setSigningInGoogle] = useState<boolean>(false);
  const [workspaceConfirmOpen, setWorkspaceConfirmOpen] = useState<boolean>(false);
  const [syncingWorkspace, setSyncingWorkspace] = useState<boolean>(false);
  const [workspaceStatus, setWorkspaceStatus] = useState<string>('');
  const [workspaceError, setWorkspaceError] = useState<string>('');

  useEffect(() => {
    setServiceSlug(defaultServiceSlug);
  }, [defaultServiceSlug]);

  useEffect(() => {
    if (prefilledLead) {
      setName(prefilledLead.name);
      setEmail(prefilledLead.email);
      if (prefilledLead.serviceInterest) {
        setServiceSlug(prefilledLead.serviceInterest);
      }
    }
  }, [prefilledLead]);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      },
    );
    return () => unsubscribe();
  }, []);

  const fetchAvailability = useCallback(async (targetDate?: string) => {
    setLoadingSlots(true);
    setAvailabilityError('');
    try {
      const query = targetDate ? `?date=${encodeURIComponent(targetDate)}` : '';
      const response = await fetch(`/api/availability${query}`);
      if (!response.ok) {
        throw new Error('Failed to load calendar availability');
      }
      const data = await response.json();
      if (Array.isArray(data.dates) && data.dates.length > 0) {
        setDates(data.dates);
      }
      if (data.date) {
        setSelectedDate(data.date);
      }
      const fetchedSlots: SlotAvailability[] = Array.isArray(data.slots) ? data.slots : [];
      setSlots(fetchedSlots);
      setSelectedSlot((prev) => {
        const stillOpen = fetchedSlots.some((s) => s.slot === prev && s.available);
        if (stillOpen) return prev;
        const firstOpen = fetchedSlots.find((s) => s.available);
        return firstOpen ? firstOpen.slot : '';
      });
    } catch {
      setAvailabilityError('Could not refresh live calendar slots. Please retry.');
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const fetchRescheduleAvailability = useCallback(
    async (targetDate: string, excludeRef: string) => {
      setLoadingRescheduleSlots(true);
      try {
        const response = await fetch(
          `/api/availability?date=${encodeURIComponent(targetDate)}&excludeRef=${encodeURIComponent(excludeRef)}`,
        );
        if (!response.ok) return;
        const data = await response.json();
        if (Array.isArray(data.dates) && data.dates.length > 0) {
          setDates(data.dates);
        }
        const fetchedSlots: SlotAvailability[] = Array.isArray(data.slots) ? data.slots : [];
        setRescheduleSlots(fetchedSlots);
        setRescheduleSlot((prev) => {
          const stillOpen = fetchedSlots.some((s) => s.slot === prev && s.available);
          if (stillOpen) return prev;
          const firstOpen = fetchedSlots.find((s) => s.available);
          return firstOpen ? firstOpen.slot : '';
        });
      } finally {
        setLoadingRescheduleSlots(false);
      }
    },
    [],
  );

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.date;
      delete next.timeSlot;
      return next;
    });
    fetchAvailability(dateStr);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateBookingInput(
      {
        name,
        email,
        phone,
        serviceSlug,
        date: selectedDate,
        timeSlot: selectedSlot,
        timezone,
        notes,
      },
      getUtcDateString(new Date()),
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          serviceSlug,
          date: selectedDate,
          timeSlot: selectedSlot,
          timezone,
          notes: notes.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        if (response.status === 409) {
          await fetchAvailability(selectedDate);
        }
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setSubmitError(data.message || 'Could not confirm your meeting.');
        }
        return;
      }

      setConfirmedBooking(data.booking as StoredBooking);
      setWasRescheduled(false);
      setRescheduleOpen(false);
      setWorkspaceStatus('');
      setWorkspaceError('');
      await fetchAvailability(selectedDate);
    } catch {
      setSubmitError('Network error while booking your consultation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const openReschedulePanel = () => {
    if (!confirmedBooking) return;
    setRescheduleDate(confirmedBooking.date);
    setRescheduleSlot(confirmedBooking.timeSlot);
    setRescheduleTimezone(confirmedBooking.timezone);
    setRescheduleErrors({});
    setRescheduleOpen(true);
    fetchRescheduleAvailability(confirmedBooking.date, confirmedBooking.bookingRef);
  };

  const handleRescheduleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!confirmedBooking) return;

    const validation = validateRescheduleInput(
      {
        date: rescheduleDate,
        timeSlot: rescheduleSlot,
        timezone: rescheduleTimezone,
      },
      getUtcDateString(new Date()),
    );

    if (!validation.valid) {
      setRescheduleErrors(validation.errors);
      return;
    }

    setRescheduleErrors({});
    setRescheduling(true);

    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(confirmedBooking.bookingRef)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: rescheduleDate,
          timeSlot: rescheduleSlot,
          timezone: rescheduleTimezone,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        if (response.status === 409) {
          await fetchRescheduleAvailability(rescheduleDate, confirmedBooking.bookingRef);
        }
        if (data.errors) {
          setRescheduleErrors(data.errors);
        } else {
          setRescheduleErrors({ form: data.message || 'Unable to reschedule that slot.' });
        }
        return;
      }

      setConfirmedBooking(data.booking as StoredBooking);
      setWasRescheduled(true);
      setRescheduleOpen(false);
      setWorkspaceStatus('Consultation rescheduled on calendar. Send updated Google Meet & Gmail notification below.');
      await fetchAvailability(rescheduleDate);
    } catch {
      setRescheduleErrors({ form: 'Network error while rescheduling. Please try again.' });
    } finally {
      setRescheduling(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningInGoogle(true);
    setWorkspaceError('');
    try {
      const res = await signInWithGoogleWorkspace();
      setGoogleUser(res.user);
      setGoogleToken(res.accessToken);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.';
      setWorkspaceError(message);
    } finally {
      setSigningInGoogle(false);
    }
  };

  const handleConfirmWorkspaceSync = async () => {
    if (!confirmedBooking || !googleToken) return;
    setWorkspaceConfirmOpen(false);
    setSyncingWorkspace(true);
    setWorkspaceError('');
    setWorkspaceStatus('');

    try {
      let eventId = confirmedBooking.googleEventId || '';
      let htmlLink = confirmedBooking.googleHtmlLink || '';
      let meetLink = confirmedBooking.meetLink || '';

      if (eventId) {
        const patched = await rescheduleGoogleMeetCalendarEvent(
          googleToken,
          eventId,
          confirmedBooking,
        );
        htmlLink = patched.htmlLink || htmlLink;
        meetLink = patched.meetLink || meetLink;
      } else {
        const created = await createGoogleMeetCalendarEvent(googleToken, confirmedBooking);
        eventId = created.eventId;
        htmlLink = created.htmlLink;
        meetLink = created.meetLink;
      }

      await sendBookingConfirmationEmail(googleToken, confirmedBooking, {
        meetLink,
        isReschedule: wasRescheduled,
      });

      const emailSentAt = new Date().toISOString();
      const syncRes = await fetch(
        `/api/bookings/${encodeURIComponent(confirmedBooking.bookingRef)}/sync`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            googleEventId: eventId,
            meetLink,
            googleHtmlLink: htmlLink,
            emailSentAt,
          }),
        },
      );

      if (syncRes.ok) {
        const syncData = await syncRes.json();
        if (syncData.booking) {
          setConfirmedBooking(syncData.booking as StoredBooking);
        }
      }

      setWorkspaceStatus(
        `Google Meet event ${wasRescheduled ? 'updated' : 'created'} and confirmation sent to ${confirmedBooking.email} via Gmail.`,
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to sync with Google Calendar and Gmail.';
      setWorkspaceError(message);
    } finally {
      setSyncingWorkspace(false);
    }
  };

  const activeDateInfo = selectedDate ? formatCalendarDate(selectedDate) : null;

  return (
    <section id="booking-calendar" className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-3">
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Automated Consultation Calendar · 30-Minute Google Meet Session
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0B2545] text-balance">
            Book or Reschedule Your Consultation via Google Meet
          </h2>
          <p className="text-base text-[#355070] leading-relaxed">
            Pick an open weekday slot, choose your focus area, and save directly to Google Calendar with a Google Meet room and email confirmation.
          </p>
        </div>

        {confirmedBooking ? (
          <div
            data-testid="booking-confirmation"
            className="rounded-lg border border-[#C7DAF2] bg-[#F4F8FE] p-6 sm:p-8 max-w-4xl space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-7 h-7 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-xs font-mono tabular-nums text-[#355070]">
                    Reference {confirmedBooking.bookingRef} · {wasRescheduled ? 'Rescheduled' : 'Confirmed'}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#0B2545]">
                    {wasRescheduled
                      ? `Consultation Rescheduled for ${confirmedBooking.name}`
                      : `Consultation Scheduled for ${confirmedBooking.name}`}
                  </h3>
                  <p className="text-sm text-[#355070]">
                    Meeting details prepared for <span className="font-semibold text-[#0B2545]">{confirmedBooking.email}</span>.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openReschedulePanel}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B2545] bg-white hover:bg-[#EAF2FC] border border-[#C7DAF2] rounded-md transition-colors cursor-pointer min-h-[44px] shrink-0"
              >
                <CalendarClock className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>Reschedule Time</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#D6E4F5]">
              <div>
                <dt className="text-xs text-[#486581]">Program Topic</dt>
                <dd className="text-sm font-semibold text-[#0B2545] mt-0.5">{confirmedBooking.serviceTitle}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#486581]">Date &amp; Time</dt>
                <dd className="text-sm font-semibold text-[#0B2545] font-mono tabular-nums mt-0.5">
                  {formatCalendarDate(confirmedBooking.date).fullLabel} · {confirmedBooking.timeSlot}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#486581]">Timezone</dt>
                <dd className="text-sm font-semibold text-[#0B2545] mt-0.5">{confirmedBooking.timezone}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#486581]">Meeting Format</dt>
                <dd className="text-sm font-semibold text-[#0B2545] mt-0.5">
                  {confirmedBooking.meetLink ? (
                    <a
                      href={confirmedBooking.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline"
                    >
                      <Video className="w-4 h-4" aria-hidden="true" />
                      <span>Join Google Meet Room</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    '30-Min Google Meet Strategy Session'
                  )}
                </dd>
              </div>
            </dl>

            {/* Inline Reschedule Panel */}
            {rescheduleOpen && (
              <form
                onSubmit={handleRescheduleSubmit}
                data-testid="reschedule-panel"
                className="rounded-md border border-[#9EC0EC] bg-white p-5 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E1ECF9]">
                  <div>
                    <h4 className="font-display text-base font-bold text-[#0B2545]">
                      Select New Date &amp; Time for {confirmedBooking.bookingRef}
                    </h4>
                    <p className="text-xs text-[#486581]">
                      Your previous slot will be released automatically once you confirm.
                    </p>
                  </div>
                  <select
                    aria-label="Reschedule timezone"
                    value={rescheduleTimezone}
                    onChange={(e) => setRescheduleTimezone(e.target.value)}
                    className="px-3 py-2 text-xs rounded-md border border-[#C7DAF2] bg-white text-[#0B2545] min-h-[40px]"
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  className="grid grid-cols-3 sm:grid-cols-6 gap-2"
                  role="group"
                  aria-label="Reschedule dates"
                >
                  {dates.slice(0, 6).map((d) => {
                    const isSelected = d.date === rescheduleDate;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        onClick={() => {
                          setRescheduleDate(d.date);
                          fetchRescheduleAvailability(d.date, confirmedBooking.bookingRef);
                        }}
                        className={`flex flex-col items-center justify-center p-2 rounded-md border text-center min-h-[58px] cursor-pointer ${
                          isSelected
                            ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                            : 'bg-[#F4F8FE] border-[#C7DAF2] text-[#0B2545] hover:border-[#1D4ED8]'
                        }`}
                      >
                        <span className={`text-[11px] ${isSelected ? 'text-blue-100' : 'text-[#486581]'}`}>
                          {d.weekdayShort}
                        </span>
                        <span className="font-mono text-xs font-bold tabular-nums">
                          {d.monthShort} {d.dayNum}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {loadingRescheduleSlots ? (
                  <div className="text-xs text-[#486581]">Loading available slots...</div>
                ) : (
                  <div
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                    role="group"
                    aria-label="Reschedule time slots"
                  >
                    {rescheduleSlots.map(({ slot, available }) => {
                      const isSelected = rescheduleSlot === slot && available;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={!available}
                          onClick={() => setRescheduleSlot(slot)}
                          className={`px-3 py-2 rounded-md border text-xs font-mono tabular-nums min-h-[44px] flex items-center justify-between ${
                            !available
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white font-semibold cursor-pointer'
                              : 'bg-white border-[#C7DAF2] text-[#0B2545] hover:border-[#1D4ED8] cursor-pointer'
                          }`}
                        >
                          <span>{slot}</span>
                          <span className="font-sans">{available ? 'Open' : 'Booked'}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {(rescheduleErrors.date || rescheduleErrors.timeSlot || rescheduleErrors.form) && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {rescheduleErrors.date || rescheduleErrors.timeSlot || rescheduleErrors.form}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={rescheduling}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer min-h-[44px]"
                  >
                    {rescheduling ? 'Saving New Time...' : 'Confirm Reschedule'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRescheduleOpen(false)}
                    className="px-4 py-2.5 text-sm font-medium text-[#355070] border border-[#C7DAF2] rounded-md hover:bg-[#F4F8FE] cursor-pointer min-h-[44px]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Google Meet + Gmail Sync Panel */}
            <div className="rounded-md border border-[#C7DAF2] bg-white p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#0B2545]">
                    Save to Google Meet &amp; Send Mail Confirmation
                  </h4>
                  <p className="text-xs text-[#486581] mt-0.5">
                    {googleToken && googleUser
                      ? `Connected as ${googleUser.email}`
                      : 'Sign in with Google to create a live Google Meet event and email confirmation, or open directly in Google Calendar.'}
                  </p>
                </div>

                {googleToken && googleUser && (
                  <button
                    type="button"
                    onClick={() => signOutGoogleWorkspace()}
                    className="text-xs font-semibold text-[#486581] hover:text-[#0B2545] underline cursor-pointer self-start sm:self-center"
                  >
                    Disconnect Google
                  </button>
                )}
              </div>

              {workspaceStatus && (
                <div className="p-3 rounded-md bg-[#EAF2FC] border border-[#9EC0EC] text-xs font-medium text-[#0B2545]">
                  {workspaceStatus}
                  {confirmedBooking.googleHtmlLink && (
                    <a
                      href={confirmedBooking.googleHtmlLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 underline text-[#1D4ED8]"
                    >
                      View in Google Calendar
                    </a>
                  )}
                </div>
              )}

              {workspaceError && (
                <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                  {workspaceError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                {googleToken ? (
                  <button
                    type="button"
                    disabled={syncingWorkspace}
                    onClick={() => setWorkspaceConfirmOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[44px]"
                  >
                    <Video className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {syncingWorkspace
                        ? 'Creating Meet & Sending Mail...'
                        : confirmedBooking.googleEventId
                        ? 'Update Google Meet & Send Reschedule Mail'
                        : 'Create Google Meet & Email Invite'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={signingInGoogle}
                    onClick={handleGoogleSignIn}
                    className="gsi-material-button"
                  >
                    <div className="gsi-material-button-state" />
                    <div className="gsi-material-button-content-wrapper">
                      <div className="gsi-material-button-icon">
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          style={{ display: 'block' }}
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                          <path fill="none" d="M0 0h48v48H0z" />
                        </svg>
                      </div>
                      <span className="gsi-material-button-contents">
                        {signingInGoogle ? 'Signing in...' : 'Sign in with Google'}
                      </span>
                    </div>
                  </button>
                )}

                <a
                  href={buildGoogleCalendarUrl(confirmedBooking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B2545] bg-[#EAF2FC] hover:bg-[#DCE9FA] border border-[#C7DAF2] rounded-md transition-colors min-h-[44px]"
                >
                  <Calendar className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Open in Google Calendar</span>
                </a>

                <a
                  href={buildMailtoConfirmationUrl(confirmedBooking, wasRescheduled)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B2545] bg-white hover:bg-[#F4F8FE] border border-[#C7DAF2] rounded-md transition-colors min-h-[44px]"
                >
                  <Mail className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Send via Email App</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    setWasRescheduled(false);
                    setRescheduleOpen(false);
                    setWorkspaceStatus('');
                    setWorkspaceError('');
                    setNotes('');
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-[#486581] hover:text-[#0B2545] border border-transparent hover:border-[#C7DAF2] rounded-md transition-colors cursor-pointer min-h-[44px]"
                >
                  Book Another Session
                </button>
              </div>
            </div>

            {/* Mandatory Explicit User Confirmation Dialog before Calendar/Gmail mutation */}
            {workspaceConfirmOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="workspace-confirm-title"
                className="fixed inset-0 z-50 bg-[#0B2545]/60 flex items-center justify-center p-4"
              >
                <div className="bg-white rounded-lg border border-[#C7DAF2] max-w-md w-full p-6 space-y-4">
                  <h4 id="workspace-confirm-title" className="font-display text-lg font-bold text-[#0B2545]">
                    {confirmedBooking.googleEventId
                      ? 'Update Google Calendar & Send Reschedule Email?'
                      : 'Create Google Meet Event & Send Confirmation Email?'}
                  </h4>
                  <p className="text-sm text-[#355070] leading-relaxed">
                    This will {confirmedBooking.googleEventId ? 'update your existing Google Calendar event to ' : 'add a Google Calendar event with a Google Meet video link for '}
                    <span className="font-semibold text-[#0B2545]">
                      {formatCalendarDate(confirmedBooking.date).fullLabel} at {confirmedBooking.timeSlot}
                    </span>{' '}
                    and send an email via Gmail to{' '}
                    <span className="font-semibold text-[#0B2545]">{confirmedBooking.email}</span>.
                  </p>
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setWorkspaceConfirmOpen(false)}
                      className="px-4 py-2.5 text-sm font-medium text-[#355070] border border-[#C7DAF2] rounded-md hover:bg-[#F4F8FE] cursor-pointer min-h-[44px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmWorkspaceSync}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer min-h-[44px]"
                    >
                      Confirm &amp; Send
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Automated Date & Time Slot Selector */}
            <div className="lg:col-span-7 rounded-lg border border-[#C7DAF2] bg-[#F4F8FE] p-5 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="booking-service" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                    Consultation Track
                  </label>
                  <select
                    id="booking-service"
                    value={serviceSlug}
                    onChange={(e) => setServiceSlug(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#C7DAF2] bg-white text-[#0B2545] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px]"
                  >
                    {SERVICES.map((service) => (
                      <option key={service.slug} value={service.slug}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="booking-timezone" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                    Your Timezone
                  </label>
                  <select
                    id="booking-timezone"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#C7DAF2] bg-white text-[#0B2545] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px]"
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date Selector Grid */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2545]">
                    <Calendar className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                    <span>1. Select Consultation Date</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => fetchAvailability(selectedDate)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#355070] hover:text-[#0B2545] cursor-pointer py-1 px-2 rounded"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingSlots ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                </div>

                <div
                  className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2"
                  role="group"
                  aria-label="Available consultation dates"
                >
                  {dates.map((d) => {
                    const isSelected = d.date === selectedDate;
                    const noSlots = d.openCount === 0;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        disabled={noSlots}
                        aria-pressed={isSelected}
                        onClick={() => handleDateSelect(d.date)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-md border text-center transition-colors duration-150 min-h-[68px] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          isSelected
                            ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                            : 'bg-white border-[#C7DAF2] text-[#0B2545] hover:border-[#1D4ED8]'
                        }`}
                      >
                        <span className={`text-[11px] font-medium ${isSelected ? 'text-blue-100' : 'text-[#486581]'}`}>
                          {d.weekdayShort}
                        </span>
                        <span className="font-mono text-base font-bold tabular-nums leading-tight mt-0.5">
                          {d.monthShort} {d.dayNum}
                        </span>
                        <span className={`text-[11px] font-mono tabular-nums mt-0.5 ${isSelected ? 'text-blue-100' : 'text-[#486581]'}`}>
                          {d.openCount} open
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.date && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {errors.date}
                  </p>
                )}
              </div>

              {/* Time Slot Selector */}
              <div className="space-y-2.5 pt-2 border-t border-[#D6E4F5]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2545]">
                    <Clock className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                    <span>
                      2. Select 30-Minute Time Slot{' '}
                      {activeDateInfo ? `(${activeDateInfo.weekdayShort}, ${activeDateInfo.monthShort} ${activeDateInfo.dayNum})` : ''}
                    </span>
                  </span>
                </div>

                {availabilityError ? (
                  <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
                    <span>{availabilityError}</span>
                    <button
                      type="button"
                      onClick={() => fetchAvailability(selectedDate)}
                      className="px-3 py-1.5 bg-white border border-red-300 rounded font-medium text-red-800 cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                ) : loadingSlots && slots.length === 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" aria-busy="true">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div key={n} className="h-12 rounded-md bg-[#DCE9FA] animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                    role="group"
                    aria-label="Available time slots"
                  >
                    {slots.map(({ slot, available }) => {
                      const isSelected = selectedSlot === slot && available;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={!available}
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedSlot(slot);
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.timeSlot;
                              return next;
                            });
                          }}
                          className={`px-3 py-2.5 rounded-md border text-sm font-mono tabular-nums transition-colors duration-150 min-h-[44px] flex items-center justify-between gap-2 ${
                            !available
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white font-semibold cursor-pointer'
                              : 'bg-white border-[#C7DAF2] text-[#0B2545] hover:border-[#1D4ED8] cursor-pointer'
                          }`}
                        >
                          <span>{slot}</span>
                          <span
                            className={`text-[11px] font-sans ${
                              !available ? 'text-slate-500' : isSelected ? 'text-blue-100' : 'text-[#486581]'
                            }`}
                          >
                            {available ? 'Open' : 'Booked'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {errors.timeSlot && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {errors.timeSlot}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Attendee Details & Confirm */}
            <div className="lg:col-span-5 rounded-lg border border-[#C7DAF2] bg-white p-5 sm:p-7">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="pb-3 border-b border-[#D6E4F5]">
                  <h3 className="font-display text-lg font-bold text-[#0B2545]">
                    3. Attendee Details
                  </h3>
                  <p className="text-xs text-[#486581] mt-1 font-mono tabular-nums">
                    {activeDateInfo ? activeDateInfo.fullLabel : 'Select a date'} · {selectedSlot || 'No slot selected'}
                  </p>
                </div>

                <div>
                  <label htmlFor="booking-name" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="booking-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Lee"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px] ${
                      errors.name ? 'border-red-600' : 'border-[#C7DAF2]'
                    }`}
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1.5 text-xs text-red-700 font-medium">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-email" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="booking-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@company.com"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px] ${
                      errors.email ? 'border-red-600' : 'border-[#C7DAF2]'
                    }`}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1.5 text-xs text-red-700 font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-phone" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#C7DAF2] bg-white text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px]"
                  />
                </div>

                <div>
                  <label htmlFor="booking-notes" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                    What would you like to audit or learn?
                  </label>
                  <textarea
                    id="booking-notes"
                    name="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your website, current monthly ad spend, or learning goals..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#C7DAF2] bg-white text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                  {errors.notes && (
                    <p role="alert" className="mt-1 text-xs text-red-700 font-medium">
                      {errors.notes}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[44px]"
                >
                  {submitting ? 'Confirming Google Meet...' : 'Confirm Google Meet Consultation'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
