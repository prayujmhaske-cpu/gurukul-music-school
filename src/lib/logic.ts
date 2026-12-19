import { addDays, addMonths, dayOf, diffDays, fmtDate, todayISO } from './date';
import { t } from './i18n';
import type { Instrument, Mark, Slot, State, Student } from './types';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

export const firstName = (name: string) => name.replace(/^(dr|smt|shri|mrs|ms|mr|pt|pandit)\.?\s+/i, '').split(' ')[0];

// ---------- Fees ----------
export type FeeKey = 'paid' | 'due' | 'expired';
export type FeeStatus = { key: FeeKey; label: string; daysLeft: number };

export function feeStatus(s: Student, today = todayISO()): FeeStatus {
  const daysLeft = diffDays(s.paidUntil, today);
  if (daysLeft < 0) {
    const n = -daysLeft;
    return { key: 'expired', label: n === 1 ? t('fee.expiredYesterday') : t('fee.expiredAgo', { n }), daysLeft };
  }
  if (daysLeft <= 7) {
    return { key: 'due', label: daysLeft === 0 ? t('fee.dueToday') : daysLeft === 1 ? t('fee.dueTomorrow') : t('fee.dueIn', { n: daysLeft }), daysLeft };
  }
  return { key: 'paid', label: t('fee.paidTill', { d: fmtDate(s.paidUntil) }), daysLeft };
}

export function applyPayment(s: Student, months: number, method: string, today = todayISO()): Student {
  const base = s.paidUntil >= today ? s.paidUntil : today;
  return {
    ...s,
    paidUntil: addMonths(base, months),
    payments: [{ id: uid(), date: today, amount: s.monthlyFee * months, months, method }, ...s.payments],
  };
}

export function collectedThisMonth(state: State, today = todayISO()) {
  const ym = today.slice(0, 7);
  let fees = 0;
  state.students.forEach((s) => s.payments.forEach((p) => p.date.startsWith(ym) && (fees += p.amount)));
  return fees;
}

export function pendingAmount(state: State, today = todayISO()) {
  return state.students
    .filter((s) => feeStatus(s, today).key !== 'paid')
    .reduce((sum, s) => sum + s.monthlyFee, 0);
}

// ---------- Schedule ----------
export type ClassItem = { student: Student; slot: Slot };

export function classesOn(state: State, date: string): ClassItem[] {
  const d = dayOf(date);
  const items: ClassItem[] = [];
  state.students.forEach((student) => student.slots.forEach((slot) => slot.day === d && items.push({ student, slot })));
  return items.sort((a, b) => a.slot.start.localeCompare(b.slot.start));
}

export function nextClass(s: Student, now = new Date()) {
  if (!s.slots.length) return null;
  const today = todayISO();
  const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  for (let i = 0; i < 8; i++) {
    const date = addDays(today, i);
    const d = dayOf(date);
    const todays = s.slots
      .filter((sl) => sl.day === d && (i > 0 || sl.start > hm))
      .sort((a, b) => a.start.localeCompare(b.start));
    if (todays.length) return { date, slot: todays[0] };
  }
  return null;
}

// ---------- Attendance ----------
export function attendanceStats(state: State, studentId: string, days = 30, today = todayISO()) {
  let p = 0,
    a = 0,
    l = 0;
  const recent: { date: string; mark: Mark }[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(today, -i);
    const m = state.attendance[date]?.[studentId];
    if (m) {
      if (m === 'P') p++;
      else if (m === 'A') a++;
      else l++;
      recent.push({ date, mark: m });
    }
  }
  const total = p + a;
  return { p, a, l, pct: total ? Math.round((p / total) * 100) : null, recent };
}

// ---------- Instruments ----------
export function instrumentStatus(inst: Instrument, today = todayISO()) {
  const due = addDays(inst.lastService, inst.everyDays);
  const left = diffDays(due, today);
  const key: FeeKey = left < 0 ? 'expired' : left <= 14 ? 'due' : 'paid';
  const label = left < 0 ? `Service overdue by ${-left} days` : left === 0 ? 'Service due today' : left <= 14 ? `Service due in ${left} days` : `Next service ${fmtDate(due)}`;
  return { due, left, key, label };
}

// ---------- Riyaz ----------
export function riyazWeek(s: Student, today = todayISO()) {
  const days = [] as { date: string; mins: number }[];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    days.push({ date, mins: s.riyaz[date] || 0 });
  }
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const date = addDays(today, -i);
    if ((s.riyaz[date] || 0) > 0) streak++;
    else if (i === 0) continue; // today not logged yet doesn't break the streak
    else break;
  }
  const total = days.reduce((a, b) => a + b.mins, 0);
  return { days, streak, total };
}

// ---------- Reminders (owner home) ----------
export type Reminder = { id: string; tone: FeeKey | 'info'; icon: string; title: string; sub: string; href?: string };

export function ownerReminders(state: State, today = todayISO()): Reminder[] {
  const out: Reminder[] = [];
  const expired = state.students.filter((s) => feeStatus(s, today).key === 'expired');
  const due = state.students.filter((s) => feeStatus(s, today).key === 'due');
  if (expired.length)
    out.push({ id: 'exp', tone: 'expired', icon: 'alert-circle', title: `${expired.length} fee${expired.length > 1 ? 's' : ''} expired`, sub: expired.map((s) => firstName(s.name)).join(', '), href: '/owner/students?filter=expired' });
  if (due.length)
    out.push({ id: 'due', tone: 'due', icon: 'time', title: `${due.length} fee${due.length > 1 ? 's' : ''} due this week`, sub: due.map((s) => firstName(s.name)).join(', '), href: '/owner/students?filter=due' });
  state.instruments.forEach((i) => {
    const st = instrumentStatus(i, today);
    if (st.key !== 'paid') out.push({ id: 'ins' + i.id, tone: st.key, icon: 'construct', title: i.name, sub: st.label, href: '/instruments' });
  });
  state.meetings
    .filter((m) => diffDays(m.date, today) >= 0 && diffDays(m.date, today) <= 7)
    .forEach((m) => out.push({ id: 'm' + m.id, tone: 'info', icon: 'people', title: m.title, sub: `${relDay2(m.date, today)} at ${m.time}`, href: '/meetings' }));
  state.events
    .filter((e) => diffDays(e.date, today) >= 0 && diffDays(e.date, today) <= 14)
    .forEach((e) => out.push({ id: 'e' + e.id, tone: 'info', icon: 'musical-notes', title: e.title, sub: `${relDay2(e.date, today)} at ${e.venue}`, href: `/event/${e.id}` }));
  return out;
}

const relDay2 = (s: string, today: string) => {
  const d = diffDays(s, today);
  return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : fmtDate(s);
};

export const seatsBooked = (e: { bookings: { seats: number }[] }) => e.bookings.reduce((a, b) => a + b.seats, 0);
export const eventCollection = (e: { entryFee: number; bookings: { seats: number; paid: boolean }[] }) =>
  e.bookings.filter((b) => b.paid).reduce((a, b) => a + b.seats * e.entryFee, 0);
