import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIME_SLOTS,
  buildGoogleCalendarUrl,
  buildMailtoConfirmationUrl,
  convertSlotToIsoRange,
  formatCalendarDate,
  getAvailableSlotsForDate,
  getBookableDates,
  isSlotConflict,
  isValidEmail,
  validateBookingInput,
  validateLeadInput,
  validateRescheduleInput,
} from './scheduling';

test('isValidEmail accepts standard emails and rejects invalid formats', () => {
  assert.equal(isValidEmail('founder@acme.co'), true);
  assert.equal(isValidEmail('  alex.morgan+seo@studio.io  '), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('missing@domain'), false);
  assert.equal(isValidEmail(''), false);
});

test('getBookableDates skips Saturday and Sunday consistently', () => {
  const dates = getBookableDates('2026-11-27', 5);
  assert.equal(dates.length, 5);
  assert.deepEqual(
    dates.map((d) => d.date),
    ['2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'],
  );
  assert.equal(dates[0].weekdayShort, 'Fri');
  assert.equal(dates[1].weekdayShort, 'Mon');
});

test('formatCalendarDate formats UTC date cleanly', () => {
  const formatted = formatCalendarDate('2026-11-30');
  assert.equal(formatted.weekdayShort, 'Mon');
  assert.equal(formatted.monthShort, 'Nov');
  assert.equal(formatted.dayNum, '30');
  assert.equal(formatted.fullLabel, 'Monday, Nov 30, 2026');
});

test('slot availability detects booked conflicts and supports excludeBookingRef for reschedule', () => {
  const existing = [
    { bookingRef: 'TA-1001', date: '2026-11-30', timeSlot: '10:30 AM' },
    { bookingRef: 'TA-1002', date: '2026-11-30', timeSlot: '02:00 PM' },
  ];

  assert.equal(isSlotConflict('2026-11-30', '10:30 AM', existing), true);
  assert.equal(isSlotConflict('2026-11-30', '10:30 AM', existing, 'TA-1001'), false);
  assert.equal(isSlotConflict('2026-11-30', '02:00 PM', existing, 'TA-1001'), true);

  const slots = getAvailableSlotsForDate('2026-11-30', existing, 'TA-1001');
  assert.equal(slots.length, TIME_SLOTS.length);
  assert.equal(slots.find((s) => s.slot === '10:30 AM')?.available, true);
  assert.equal(slots.find((s) => s.slot === '02:00 PM')?.available, false);
});

test('validateLeadInput catches missing fields and invalid email', () => {
  const bad = validateLeadInput({
    name: 'A',
    email: 'not-an-email',
    serviceInterest: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.serviceInterest);

  const good = validateLeadInput({
    name: 'Priya Nair',
    email: 'priya@northstar.io',
    serviceInterest: 'seo',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('validateBookingInput and validateRescheduleInput enforce weekday and valid slot', () => {
  const weekend = validateBookingInput(
    {
      name: 'Jordan Lee',
      email: 'jordan@growth.co',
      serviceSlug: 'google-ads',
      date: '2026-11-28', // Saturday
      timeSlot: '10:30 AM',
      timezone: 'America/New_York',
    },
    '2026-11-27',
  );
  assert.equal(weekend.valid, false);
  assert.ok(weekend.errors.date);

  const validReschedule = validateRescheduleInput(
    {
      date: '2026-12-01',
      timeSlot: '03:30 PM',
      timezone: 'Asia/Kolkata',
    },
    '2026-11-27',
  );
  assert.equal(validReschedule.valid, true);
});

test('convertSlotToIsoRange and Google Calendar / Mailto URLs build accurately', () => {
  const range = convertSlotToIsoRange('2026-12-01', '02:00 PM');
  assert.equal(range.startLocal, '2026-12-01T14:00:00');
  assert.equal(range.endLocal, '2026-12-01T14:30:00');

  const gcalUrl = buildGoogleCalendarUrl({
    bookingRef: 'TA-3040',
    name: 'Deepak Rajput',
    email: 'deepak@example.com',
    serviceTitle: 'Google Ads Engineering',
    date: '2026-12-01',
    timeSlot: '10:30 AM',
    timezone: 'Asia/Kolkata',
    meetLink: 'https://meet.google.com/abc-defg-hij',
  });
  assert.match(gcalUrl, /^https:\/\/calendar\.google\.com\/calendar\/render\?/);
  assert.match(gcalUrl, /ctz=Asia%2FKolkata/);
  assert.match(gcalUrl, /20261201T103000%2F20261201T110000/);
  assert.match(gcalUrl, /meet\.google\.com/);

  const mailto = buildMailtoConfirmationUrl(
    {
      bookingRef: 'TA-3040',
      name: 'Deepak Rajput',
      email: 'deepak@example.com',
      serviceTitle: 'Google Ads Engineering',
      date: '2026-12-01',
      timeSlot: '10:30 AM',
      timezone: 'Asia/Kolkata',
    },
    true,
  );
  assert.match(mailto, /^mailto:/);
  assert.match(mailto, /Rescheduled/);
});
