import { todayISO } from './date';
import { classesOn } from './logic';
import type { Checkin, State } from './types';

/** The code changes every 30 seconds, so a code shared on WhatsApp soon stops working. */
export const WINDOW = 30_000;

export function codeAt(secret: string, time: number) {
  const s = `${secret}:${Math.floor(time / WINDOW)}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return String((h >>> 0) % 10000).padStart(4, '0');
}

export const secondsLeft = (time: number) => Math.ceil((WINDOW - (time % WINDOW)) / 1000);

export function activeCheckin(state: State, now = Date.now()): Checkin | null {
  const c = state.checkin;
  return c && c.date === todayISO() && now < c.endsAt ? c : null;
}

/** Accept the current code and the one just before it, for students who type a little slowly. */
export const codeMatches = (c: Checkin, input: string, now = Date.now()) =>
  input === codeAt(c.secret, now) || input === codeAt(c.secret, now - WINDOW);

export const qrValue = (code: string) => `GURUKUL-CHECKIN:${code}`;
export const codeFromQr = (data: string) => (data.startsWith('GURUKUL-CHECKIN:') ? data.slice(16) : null);

/** Students expected in this check-in. */
export function expected(state: State, c: Pick<Checkin, 'date' | 'batch'>) {
  return classesOn(state, c.date).filter((x) => c.batch === 'all' || x.slot.start === c.batch);
}

export function newSecret() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
