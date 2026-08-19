/**
 * Opening hours, in one place. The header status chip, the reservation form
 * and the Restaurant structured data all read from here so the site can never
 * advertise three different sets of hours.
 */

/** The restaurant floor is in Ampang Jaya; every hour below is local to it. */
export const KL_TIME_ZONE = 'Asia/Kuala_Lumpur';

/** Doors open at 11:00 and close at 23:00, seven days a week. */
export const OPENING_HOUR = 11;
export const CLOSING_HOUR = 23;

/** `HH:MM` strings for schema.org's OpeningHoursSpecification. */
export const OPENS_AT = `${String(OPENING_HOUR).padStart(2, '0')}:00`;
export const CLOSES_AT = `${String(CLOSING_HOUR).padStart(2, '0')}:00`;

/**
 * Today's date in Kuala Lumpur as `YYYY-MM-DD`.
 *
 * Not `toISOString()`: that reports the UTC day, which runs eight hours behind
 * Malaysia, so between midnight and 08:00 local it would name yesterday.
 */
export function klDateISO(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: KL_TIME_ZONE });
}

/** Minutes since midnight in Kuala Lumpur. */
export function klMinutesOfDay(now: Date = new Date()): number {
  const [hour, minute] = now
    .toLocaleTimeString('en-GB', {
      timeZone: KL_TIME_ZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
    .split(':')
    .map(Number);
  return hour * 60 + minute;
}

/** Whether the restaurant is serving right now, by Kuala Lumpur time. */
export function isOpenNow(now: Date = new Date()): boolean {
  const minutes = klMinutesOfDay(now);
  return minutes >= OPENING_HOUR * 60 && minutes < CLOSING_HOUR * 60;
}

/**
 * Hours subtracted from the wall clock before it is displayed or compared
 * against opening hours.
 *
 * This is a deliberate manual correction, not a time-zone rule: it shifts the
 * clock for every visitor, so a guest whose own device is accurate will see a
 * time that is off by this amount. Set back to 0 to show true Kuala Lumpur
 * time again — nothing else needs to change.
 */
export const CLOCK_OFFSET_HOURS = -3;

/** The instant the site should treat as "now", with the offset above applied. */
export function shiftedNow(now: Date = new Date()): Date {
  return new Date(now.getTime() + CLOCK_OFFSET_HOURS * 60 * 60 * 1000);
}
