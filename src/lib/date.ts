import { t } from './i18n';

// Small date helpers working on local 'YYYY-MM-DD' strings (no timezone surprises).
const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const todayISO = () => toISO(new Date());

export const addDays = (s: string, n: number) => {
  const d = parseISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export const addMonths = (s: string, n: number) => {
  const d = parseISO(s);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
};

export const diffDays = (a: string, b: string) =>
  Math.round((parseISO(a).getTime() - parseISO(b).getTime()) / 86400000);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const fmtDate = (s: string) => {
  const d = parseISO(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const fmtDateLong = (s: string) => {
  const d = parseISO(s);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
export const monthShort = (s: string) => MONTHS[parseISO(s).getMonth()];
export const dayOf = (s: string) => parseISO(s).getDay();

export const fmtTime = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${pad(m)} ${ap}`;
};

export const endTime = (hhmm: string, mins: number) => {
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m + mins;
  return `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`;
};

export const relDay = (s: string, today = todayISO()) => {
  const d = diffDays(s, today);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d === -1) return 'Yesterday';
  if (d > 1 && d < 7) return `In ${d} days`;
  if (d < -1 && d > -7) return `${-d} days ago`;
  return fmtDate(s);
};

export const rupees = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

// Traditional time-of-day (prahar) raag association — used for the greeting.
export function praharRaag(date = new Date()) {
  const h = date.getHours();
  if (h >= 4 && h < 7) return { raag: 'Bhairav', time: 'Dawn' };
  if (h >= 7 && h < 10) return { raag: 'Bilawal', time: 'Morning' };
  if (h >= 10 && h < 13) return { raag: 'Sarang', time: 'Late morning' };
  if (h >= 13 && h < 16) return { raag: 'Multani', time: 'Afternoon' };
  if (h >= 16 && h < 19) return { raag: 'Puriya Dhanashri', time: 'Sunset' };
  if (h >= 19 && h < 22) return { raag: 'Yaman', time: 'Evening' };
  if (h >= 22 || h < 1) return { raag: 'Bageshri', time: 'Night' };
  return { raag: 'Malkauns', time: 'Late night' };
}

export const greeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 12) return t('greet.morning');
  if (h < 17) return t('greet.afternoon');
  return t('greet.evening');
};

export const raagLine = (date = new Date()) => {
  const r = praharRaag(date);
  return t('raag.hour', { time: t('time.' + r.time), raag: t('raag.' + r.raag) });
};
