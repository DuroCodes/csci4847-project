import { DEMO_NOW } from '../data/patient';

const TZ = 'America/New_York';

export const toDate = (value: string) => {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T16:00:00Z`) : new Date(value);
};

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...opts });

const dayKeyFmt = fmt({ year: 'numeric', month: '2-digit', day: '2-digit' });
const dayKey = (d: Date) => dayKeyFmt.format(d);

export const demoNow = () => new Date(DEMO_NOW);

/** Whole calendar days from the demo "today" to the given date (negative = past). */
export const daysFromToday = (value: string) => {
  const [m1, d1, y1] = dayKey(toDate(value)).split('/').map(Number);
  const [m2, d2, y2] = dayKey(demoNow()).split('/').map(Number);
  return Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86_400_000);
};

export const money = (n: number, opts: { cents?: boolean } = {}) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: opts.cents === false ? 0 : 2,
    maximumFractionDigits: opts.cents === false ? 0 : 2,
  }).format(n);
};

/** "Oct 14" in the demo year, "Feb 11, 2025" otherwise. */
export const shortDate = (value: string) => {
  const d = toDate(value);
  const sameYear = fmt({ year: 'numeric' }).format(d) === fmt({ year: 'numeric' }).format(demoNow());
  return fmt(sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
};

export const fullDate = (value: string) => fmt({ month: 'long', day: 'numeric', year: 'numeric' }).format(toDate(value));
export const weekdayDate = (value: string) => fmt({ weekday: 'long', month: 'long', day: 'numeric' }).format(toDate(value));
export const shortWeekdayDate = (value: string) => fmt({ weekday: 'short', month: 'short', day: 'numeric' }).format(toDate(value));
export const time = (value: string) => fmt({ hour: 'numeric', minute: '2-digit' }).format(toDate(value));
export const monthYear = (value: string) => fmt({ month: 'long', year: 'numeric' }).format(toDate(value));
export const monthShort = (value: string) => fmt({ month: 'short' }).format(toDate(value));
export const dayOfMonth = (value: string) => fmt({ day: 'numeric' }).format(toDate(value));

export const relativeDay = (value: string) => {
  const diff = daysFromToday(value);
  if (diff === 0) return 'Today';
  if (diff === -1) return 'Yesterday';
  if (diff === 1) return 'Tomorrow';
  if (diff < 0 && diff > -7) return `${-diff} days ago`;
  if (diff > 0 && diff < 7) return `In ${diff} days`;
  return shortDate(value);
};

export const syncTime = (value: string | null) => {
  if (!value) return 'Never synced';
  const diff = daysFromToday(value);
  const t = time(value);
  if (diff === 0) return `Today, ${t}`;
  if (diff === -1) return `Yesterday, ${t}`;
  return `${shortDate(value)}, ${t}`;
};

export const greeting = () => {
  const hour = Number(fmt({ hour: 'numeric', hour12: false }).format(demoNow()));
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export const ageFrom = (dob: string) => {
  const now = demoNow();
  const birth = toDate(dob);
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const m = now.getUTCMonth() - birth.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < birth.getUTCDate())) age--;
  return age;
};

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
