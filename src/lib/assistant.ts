// Gurukul assistant. Answers from the app's own data (works offline),
// and can forward questions to an n8n AI chat workflow when a link is set in Settings.
import { DAYS, DAYS_LONG, dayOf, endTime, fmtDate, fmtTime, relDay, rupees, todayISO } from './date';
import { classesOn, collectedThisMonth, feeStatus, firstName, instrumentStatus, nextClass, riyazWeek } from './logic';
import type { State, Student } from './types';

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

export function suggestions(state: State): string[] {
  return state.session.role === 'owner'
    ? ["Who hasn't paid fees?", "Today's classes", 'Collection this month', 'Next event', 'Instruments due for service']
    : ['When is my next class?', 'Is my fee due?', 'My riyaz this week', 'Upcoming events', 'Raag of the week'];
}

export function localAnswer(state: State, raw: string): string {
  const q = raw.toLowerCase();
  const today = todayISO();
  const owner = state.session.role === 'owner';
  const me = state.students.find((s) => s.id === state.session.studentId);

  if (has(q, 'hello', 'hi ', 'namaste', 'namaskar') && q.length < 20)
    return owner ? `Namaste ${firstName(state.profile.name)} ji! Ask me about fees, classes, events or instruments.` : `Namaste ${me ? firstName(me.name) : ''}! Ask me about your classes, fees, riyaz or events.`;

  if (has(q, 'raag', 'raga')) {
    const n = state.notices.find((x) => x.kind === 'Raag');
    return n ? `${n.title}\n\n${n.body}` : 'No raag of the week has been posted yet.';
  }

  if (has(q, 'event', 'concert', 'baithak', 'program', 'workshop')) {
    const up = state.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    if (!up.length) return 'There are no upcoming events right now.';
    return up
      .slice(0, 3)
      .map((e) => `• ${e.title}: ${relDay(e.date, today)}, ${fmtTime(e.time)} at ${e.venue}. ${e.entryFee ? `${rupees(e.entryFee)} per seat.` : 'Free entry.'}`)
      .join('\n');
  }

  if (owner) {
    if (has(q, 'fee', 'paid', 'pay', 'due', 'pending', 'expired', 'unpaid')) {
      if (has(q, 'collect', 'earn', 'income', 'month')) return `You have collected ${rupees(collectedThisMonth(state, today))} in fees this month.`;
      const exp = state.students.filter((s) => feeStatus(s, today).key === 'expired');
      const due = state.students.filter((s) => feeStatus(s, today).key === 'due');
      if (!exp.length && !due.length) return 'Everyone is paid up. No fees pending this week.';
      const lines = [];
      if (exp.length) lines.push(`Expired (${exp.length}): ` + exp.map((s) => `${s.name} (${feeStatus(s, today).label.toLowerCase()})`).join(', '));
      if (due.length) lines.push(`Due this week (${due.length}): ` + due.map((s) => `${s.name} (${fmtDate(s.paidUntil)})`).join(', '));
      lines.push('Open a student to send a WhatsApp reminder in one tap.');
      return lines.join('\n\n');
    }
    if (has(q, 'collect', 'earn', 'income', 'revenue')) return `You have collected ${rupees(collectedThisMonth(state, today))} in fees this month.`;
    if (has(q, 'today', 'class', 'schedule', 'timetable', 'tomorrow')) {
      const date = has(q, 'tomorrow') ? new Date(Date.now() + 86400000) : new Date();
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const items = classesOn(state, iso);
      const label = has(q, 'tomorrow') ? 'tomorrow' : 'today';
      if (!items.length) return `No classes ${label}.`;
      return `${items.length} class${items.length > 1 ? 'es' : ''} ${label}:\n` + items.map((c) => `• ${fmtTime(c.slot.start)}: ${c.student.name} (${c.slot.mode})`).join('\n');
    }
    if (has(q, 'instrument', 'tanpura', 'harmonium', 'tabla', 'service', 'repair', 'maintenance')) {
      const due = state.instruments.filter((i) => instrumentStatus(i, today).key !== 'paid');
      return due.length ? due.map((i) => `• ${i.name}: ${instrumentStatus(i, today).label.toLowerCase()}`).join('\n') : 'All instruments are within their service schedule.';
    }
    if (has(q, 'meeting', 'staff', 'parents')) {
      const up = state.meetings.filter((m) => m.date >= today).sort((a, b) => a.date.localeCompare(b.date));
      return up.length ? up.map((m) => `• ${m.title}: ${relDay(m.date, today)} at ${fmtTime(m.time)}`).join('\n') : 'No meetings scheduled.';
    }
    if (has(q, 'student', 'how many')) return `You have ${state.students.length} students. ${state.students.filter((s) => s.level === 'Beginner').length} beginners, ${state.students.filter((s) => s.level === 'Intermediate').length} intermediate and ${state.students.filter((s) => s.level === 'Advanced').length} advanced.`;
    return "I can help with fees (who hasn't paid), today's classes, this month's collection, events, meetings and instrument service. Try one of the suggestions below.";
  }

  if (!me) return 'Please sign in as a student first.';
  return studentAnswer(state, me, q, today);
}

function studentAnswer(state: State, me: Student, q: string, today: string) {
  if (has(q, 'fee', 'pay', 'due', 'paid')) {
    const f = feeStatus(me, today);
    if (f.key === 'paid') return `You're all set. Your fees are paid up to ${fmtDate(me.paidUntil)}.`;
    return `Your monthly fee of ${rupees(me.monthlyFee)} is ${f.key === 'expired' ? `overdue (${f.label.toLowerCase()})` : f.label.toLowerCase()}. Tap Fees and then Pay by UPI.`;
  }
  if (has(q, 'next', 'class', 'timing', 'time', 'when', 'schedule')) {
    const nc = nextClass(me);
    const week = me.slots.map((s) => `${DAYS[s.day]} ${fmtTime(s.start)}`).join(', ');
    if (!nc) return 'You have no class timings yet. Your Guru will add them.';
    return `Your next class is ${relDay(nc.date, today).toLowerCase() === 'today' || relDay(nc.date, today).toLowerCase() === 'tomorrow' ? relDay(nc.date, today).toLowerCase() : 'on ' + DAYS_LONG[dayOf(nc.date)]} at ${fmtTime(nc.slot.start)} to ${fmtTime(endTime(nc.slot.start, nc.slot.mins))} (${nc.slot.mode.toLowerCase()}).\n\nEvery week: ${week}.`;
  }
  if (has(q, 'riyaz', 'riyaaz', 'practice', 'practise', 'streak')) {
    const r = riyazWeek(me, today);
    return `This week you practised ${r.total} minutes, with a ${r.streak} day streak. ${r.total < 150 ? 'Try for 20 to 30 minutes every day; slow aaroh-avroh with tanpura is a great start.' : 'Wonderful consistency, keep it going!'}`;
  }
  if (has(q, 'leave', 'absent', 'miss', 'cancel')) return 'To ask for leave or a timing change, message your Guru from the Guru tab.';
  if (has(q, 'guru', 'teacher', 'contact', 'phone')) return `Your Guru is ${state.profile.name}. You can message from the Guru tab.`;
  return 'I can tell you about your next class, fees, riyaz, events and the raag of the week. Try a suggestion below.';
}

/** Forward to an n8n Chat Trigger (hosted chat) webhook. Returns null if it fails. */
export async function remoteAnswer(url: string, sessionId: string, text: string): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 45000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sendMessage', sessionId, chatInput: text }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const out = Array.isArray(data) ? data[0]?.output ?? data[0]?.text : data?.output ?? data?.text;
    return typeof out === 'string' && out.trim() ? out.trim() : null;
  } catch {
    return null;
  }
}
