// Turns a typed or spoken instruction into an app action.
// Every action that changes data is shown first and only runs after "Do it".
// Understands English plus common Marathi and Hindi words.
import { Linking } from 'react-native';
import { addDays, DAYS_LONG, dayOf, fmtDate, fmtDateLong, fmtTime, rupees, todayISO } from './date';
import { applyPayment, classesOn, feeStatus, firstName, seatsBooked, uid } from './logic';
import { payByUpi } from './pay';
import type { Mark, MeetingKind, State, Student } from './types';

export type Action = {
  summary: string; // what will happen, shown on the confirm card
  apply?: (s: State) => State; // data change
  after?: (s: State) => void; // side effect after confirming (open WhatsApp, UPI…)
};

const norm = (t: string) => t.toLowerCase().replace(/[.,!?।]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (q: string, ...w: string[]) => w.some((x) => q.includes(x));

const NUM_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, twelve: 12, ek: 1, don: 2, teen: 3, char: 4, paach: 5, एक: 1, दोन: 2, दो: 2, तीन: 3, चार: 4, पाच: 5, पांच: 5, सहा: 6, छह: 6 };

function numberBefore(q: string, units: string[]) {
  for (const u of units) {
    const m = q.match(new RegExp(`(\\d+|${Object.keys(NUM_WORDS).join('|')})\\s*${u}`));
    if (m) return /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : NUM_WORDS[m[1]];
  }
  return null;
}

export function findStudents(state: State, q: string): Student[] {
  const words = new Set(q.split(' '));
  return state.students.filter((s) => {
    const parts = s.name.toLowerCase().split(' ');
    return words.has(parts[0]) || words.has(s.name.toLowerCase()) || (parts[1] && q.includes(parts.join(' ')));
  });
}

function parseDate(q: string, today: string, fallback: number): string {
  if (has(q, 'day after tomorrow', 'परवा', 'परसों')) return addDays(today, 2);
  if (has(q, 'today', 'आज')) return today;
  if (has(q, 'tomorrow', 'उद्या', 'कल ')) return addDays(today, 1);
  if (has(q, 'yesterday', 'काल ')) return addDays(today, -1);
  const inDays = q.match(/in (\d+) days?/);
  if (inDays) return addDays(today, parseInt(inDays[1], 10));
  const names = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  for (let i = 0; i < 7; i++) {
    if (q.includes(names[i]) || q.includes(names[i].slice(0, 3) + ' ')) {
      const diff = (i - dayOf(today) + 7) % 7 || 7;
      return addDays(today, diff);
    }
  }
  return addDays(today, fallback);
}

function parseTime(q: string, fallback: string): string {
  const m = q.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|baje|वाजता|बजे)?/);
  if (!m || (!m[3] && !m[2] && !q.includes(' at '))) return fallback;
  let h = parseInt(m[1], 10);
  const min = m[2] ? parseInt(m[2], 10) : 0;
  if (h > 23 || min > 59) return fallback;
  if (m[3] === 'pm' && h < 12) h += 12;
  if (m[3] === 'am' && h === 12) h = 0;
  if (!m[3] && h >= 1 && h <= 7) h += 12; // "at 5" in a music class almost always means evening
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

const MARK_WORDS: { mark: Mark; words: string[] }[] = [
  { mark: 'A', words: ['absent', 'गैरहजर', 'अनुपस्थित', 'gairhajar', 'nahi aaya', 'नहीं आया'] },
  { mark: 'L', words: ['on leave', 'leave', 'रजा', 'छुट्टी', 'chutti'] },
  { mark: 'P', words: ['present', 'हजर', 'उपस्थित', 'hajar', 'aaya', 'आया', 'came'] },
];

export function parseCommand(state: State, raw: string): Action | null {
  if (raw.trim().endsWith('?')) return null; // questions go to the Q&A brain
  const q = ' ' + norm(raw) + ' ';
  const today = todayISO();
  const owner = state.session.role === 'owner';

  if (owner) {
    // ---- Attendance
    const markEntry = MARK_WORDS.find((m) => has(q, ...m.words));
    if (markEntry && !has(q, 'meeting', 'बैठक')) {
      const date = has(q, 'yesterday', 'काल ', 'कल ') ? addDays(today, -1) : today;
      const label = { P: 'present', A: 'absent', L: 'on leave' }[markEntry.mark];
      if (has(q, ' all ', 'everyone', 'everybody', 'सगळे', 'सर्व', 'सब ')) {
        const items = classesOn(state, date);
        if (!items.length) return { summary: `There are no classes scheduled on ${fmtDate(date)}.` };
        return {
          summary: `Mark all ${items.length} students in ${fmtDate(date)}'s classes as ${label}?`,
          apply: (s) => {
            const day = { ...(s.attendance[date] ?? {}) };
            items.forEach((c) => (day[c.student.id] = markEntry.mark));
            return { ...s, attendance: { ...s.attendance, [date]: day } };
          },
        };
      }
      const who = findStudents(state, q);
      if (who.length) {
        return {
          summary: `Mark ${who.map((s) => s.name).join(', ')} ${label} for ${date === today ? 'today' : fmtDate(date)}?`,
          apply: (s) => {
            const day = { ...(s.attendance[date] ?? {}) };
            who.forEach((w) => (day[w.id] = markEntry.mark));
            return { ...s, attendance: { ...s.attendance, [date]: day } };
          },
        };
      }
    }

    // ---- Payment received
    if (has(q, ' paid', 'payment', 'received', 'fees from', 'fee from', 'भरली', 'भरले', 'दी ', 'जमा', 'मिली')) {
      const who = findStudents(state, q);
      if (who.length === 1) {
        const s = who[0];
        const months = numberBefore(q, ['months?', 'महिने', 'महिना', 'महीने', 'महीना']) ?? 1;
        const method = has(q, 'cash', 'रोख', 'नकद') ? 'Cash' : has(q, 'bank', 'neft', 'transfer') ? 'Bank' : 'UPI';
        const after = applyPayment(s, months, method, today);
        return {
          summary: `Record ${rupees(s.monthlyFee * months)} (${months} month${months > 1 ? 's' : ''}, ${method}) from ${s.name}? Fees will be paid up to ${fmtDate(after.paidUntil)}.`,
          apply: (st) => ({ ...st, students: st.students.map((x) => (x.id === s.id ? applyPayment(x, months, method, today) : x)) }),
        };
      }
    }

    // ---- Fee reminder on WhatsApp
    if (has(q, 'remind', 'reminder', 'आठवण', 'याद दिला')) {
      let who = findStudents(state, q);
      if (!who.length && has(q, 'all', 'everyone', 'सगळ्यांना', 'सबको')) who = state.students.filter((s) => feeStatus(s, today).key !== 'paid');
      if (who.length === 1) {
        const s = who[0];
        return {
          summary: `Open WhatsApp with a fee reminder for ${s.name} (${rupees(s.monthlyFee)}, due ${fmtDate(s.paidUntil)})? You press send.`,
          after: (st) => {
            const msg = `Namaste ${firstName(s.name)}, a gentle reminder from ${st.profile.school}: your monthly fee of ${rupees(s.monthlyFee)} is due on ${fmtDate(s.paidUntil)}.${st.profile.upi ? ` UPI: ${st.profile.upi}.` : ''} Thank you!`;
            const num = s.phone.replace(/\D/g, '').slice(-10);
            Linking.openURL(`https://wa.me/91${num}?text=${encodeURIComponent(msg)}`).catch(() => {});
          },
        };
      }
      if (who.length > 1) return { summary: `${who.length} students have fees pending: ${who.map((s) => firstName(s.name)).join(', ')}. Say "remind <name>" to send one at a time.` };
    }

    // ---- Meeting
    if (has(q, 'meeting', 'बैठक', 'मीटिंग', 'meet ')) {
      const kind: MeetingKind = has(q, 'staff', 'स्टाफ', 'accompan') ? 'Staff' : has(q, 'parent', 'पालक', 'अभिभावक') ? 'Parents' : 'Monthly';
      const date = parseDate(q, today, 7);
      const time = parseTime(q, '11:00');
      const about = raw.match(/(?:about|for|agenda|on the topic of|विषय)[:\s]+(.+)$/i)?.[1]?.trim();
      const title = kind === 'Staff' ? 'Staff meeting' : kind === 'Parents' ? 'Parents meet' : 'Monthly meeting';
      return {
        summary: `Schedule "${title}" on ${fmtDateLong(date)} at ${fmtTime(time)}${about ? `, agenda: ${about}` : ''}?`,
        apply: (s) => ({ ...s, meetings: [...s.meetings, { id: uid(), kind, title, date, time, agenda: about || 'To be shared.' }] }),
      };
    }

    // ---- Notice to students
    if (has(q, 'notice', 'announce', 'tell students', 'tell all students', 'सूचना', 'घोषणा')) {
      const body = raw.replace(/^.*?(notice|announce(ment)?|tell (all )?students( that)?|सूचना|घोषणा)\s*[:\-–]?\s*/i, '').trim();
      if (body.length > 3) {
        const isRaag = /raag of the week|राग/i.test(raw);
        const title = body.length > 48 ? body.slice(0, 45) + '…' : body;
        return {
          summary: `Post this ${isRaag ? 'raag of the week' : 'notice'} to all students?\n\n"${body}"`,
          apply: (s) => ({ ...s, notices: [{ id: uid(), date: today, kind: isRaag ? 'Raag' : 'Notice', title, body }, ...s.notices] }),
        };
      }
    }

    // ---- Instrument serviced
    if (has(q, 'serviced', 'service done', 'repaired', 'tuned', 'fixed', 'दुरुस्त', 'ठीक करवा')) {
      const inst = state.instruments.find((i) => q.includes(i.kind.toLowerCase()) || i.name.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w)));
      if (inst)
        return {
          summary: `Mark "${inst.name}" as serviced today? The next reminder moves to ${inst.everyDays} days from now.`,
          apply: (s) => ({ ...s, instruments: s.instruments.map((x) => (x.id === inst.id ? { ...x, lastService: today } : x)) }),
        };
    }

    // ---- Add a weekly class timing
    if (has(q, 'add class', 'add timing', 'new class', 'class for', 'timing for', 'वर्ग जोडा', 'क्लास जोड')) {
      const who = findStudents(state, q);
      const dayIdx = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].findIndex((d) => q.includes(d));
      if (who.length === 1 && dayIdx >= 0) {
        const time = parseTime(q, '17:00');
        const mins = numberBefore(q, ['min', 'minutes']) ?? (has(q, 'hour and half', '1.5 hour', '90') ? 90 : 60);
        const mode = has(q, 'online', 'zoom', 'video') ? 'Online' : 'Studio';
        const s = who[0];
        return {
          summary: `Add a weekly class for ${s.name}: every ${DAYS_LONG[dayIdx]} at ${fmtTime(time)}, ${mins} min, ${mode.toLowerCase()}?`,
          apply: (st) => ({ ...st, students: st.students.map((x) => (x.id === s.id ? { ...x, slots: [...x.slots, { id: uid(), day: dayIdx, start: time, mins, mode }] } : x)) }),
        };
      }
    }

    // ---- New student
    if (has(q, 'add student', 'new student', 'admission', 'विद्यार्थी जोडा', 'नया विद्यार्थी')) {
      const phone = raw.replace(/\D/g, '').match(/\d{10}$/)?.[0];
      const name = raw
        .replace(/^.*?(add student|new student|admission( for)?|विद्यार्थी जोडा|नया विद्यार्थी)\s*[:\-]?\s*/i, '')
        .replace(/[\d+\s-]{10,}$/, '')
        .replace(/\b(phone|number|mobile)\b.*$/i, '')
        .trim();
      if (name.length > 1 && phone) {
        return {
          summary: `Add new student ${name} (${phone}), Hindustani Vocal, ${rupees(2000)}/month? You can change course, fee and timings on their page.`,
          apply: (s) => ({
            ...s,
            students: [
              { id: uid(), name, phone, course: 'Hindustani Vocal', level: 'Beginner', joined: today, monthlyFee: 2000, paidUntil: today, slots: [], payments: [], riyaz: {}, color: '#3B2C66' },
              ...s.students,
            ],
          }),
        };
      }
      return { summary: 'To add a student, say their name and 10-digit phone, e.g. "Add student Riya Sawant 9876543210".' };
    }
    return null;
  }

  // ===== Student commands =====
  const me = state.students.find((s) => s.id === state.session.studentId);
  if (!me) return null;

  if (has(q, 'riyaz', 'riyaaz', 'practice', 'practise', 'practiced', 'practised', 'रियाज', 'सराव', 'अभ्यास')) {
    const mins = numberBefore(q, ['min', 'minutes', 'मिनिट', 'मिनट']) ?? (numberBefore(q, ['hour', 'hours', 'तास', 'घंटा', 'घंटे']) ?? 0) * 60;
    if (mins > 0)
      return {
        summary: `Log ${mins} minutes of riyaz for today?`,
        apply: (s) => ({ ...s, students: s.students.map((x) => (x.id === me.id ? { ...x, riyaz: { ...x.riyaz, [today]: (x.riyaz[today] || 0) + mins } } : x)) }),
      };
  }

  if (has(q, 'book', 'seat', 'ticket', 'बुक', 'सीट')) {
    const up = state.events.filter((e) => e.date >= today);
    const ev = up.find((e) => e.title.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w))) ?? (up.length === 1 ? up[0] : undefined);
    if (ev) {
      const seats = numberBefore(q, ['seats?', 'tickets?', 'सीट', 'जागा']) ?? 1;
      const left = ev.capacity - seatsBooked(ev);
      if (seats > left) return { summary: `Only ${left} seats are left for ${ev.title}.` };
      return {
        summary: `Book ${seats} seat${seats > 1 ? 's' : ''} for ${ev.title} on ${fmtDate(ev.date)}${ev.entryFee ? ` (${rupees(ev.entryFee * seats)})` : ' (free entry)'}?`,
        apply: (s) => ({ ...s, events: s.events.map((e) => (e.id === ev.id ? { ...e, bookings: [...e.bookings, { id: uid(), name: me.name, studentId: me.id, seats, paid: ev.entryFee === 0 }] } : e)) }),
      };
    }
  }

  if (has(q, 'pay', 'भरा', 'भरायची', 'भरनी', 'भरें') && has(q, 'fee', 'fees', 'फी', 'फ़ीस')) {
    return {
      summary: `Open your UPI app to pay ${rupees(me.monthlyFee)} to ${state.profile.name}?`,
      after: (st) => {
        payByUpi(st.profile.upi, st.profile.name, me.monthlyFee, `${st.profile.school} fee ${me.name}`);
      },
    };
  }

  if (has(q, 'leave', 'absent', 'can\'t come', 'cannot come', 'won\'t come', 'रजा', 'येणार नाही', 'नहीं आ')) {
    const date = parseDate(q, today, 1);
    return {
      summary: `Send your Guru a WhatsApp leave request for ${fmtDateLong(date)}? You press send.`,
      after: (st) => {
        const phone = st.profile.phone.replace(/\D/g, '').slice(-10);
        const msg = `Namaste Guruji, this is ${me.name}. I won't be able to attend class on ${fmtDateLong(date)}. Sorry for the inconvenience.`;
        Linking.openURL(phone ? `https://wa.me/91${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`).catch(() => {});
      },
    };
  }
  return null;
}

export function ownerCommandExamples() {
  return ['Mark Aarav present', 'Mark all present', 'Rohan paid 3 months cash', 'Remind Kabir', 'Staff meeting tomorrow at 4 pm', 'Notice: no class on Monday', 'Tanpura serviced'];
}
export function studentCommandExamples() {
  return ['I did 30 minutes riyaz', 'Book 2 seats for Ghazal Sandhya', 'Pay my fees', 'I am on leave tomorrow'];
}
