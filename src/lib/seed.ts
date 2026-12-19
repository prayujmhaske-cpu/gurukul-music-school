// Demo data. All students, phone numbers, sponsors and amounts are fictional
// sample data so the app looks alive on first launch. Reset anytime from Settings.
import { addDays, dayOf, todayISO } from './date';
import { avatarColors } from './theme';
import type { Mark, Slot, State, Student } from './types';

export const VERSION = 6;

let n = 0;
const id = () => 'seed' + ++n;

const slot = (day: number, start: string, mins = 60, mode: Slot['mode'] = 'Studio'): Slot => ({ id: id(), day, start, mins, mode });

export function makeSeed(): State {
  n = 0;
  const t = todayISO();
  const mk = (
    name: string,
    course: string,
    level: Student['level'],
    fee: number,
    paidOffset: number,
    slots: Slot[],
    joinedDaysAgo: number,
    phone: string,
    guardian?: string
  ): Student => {
    const paidUntil = addDays(t, paidOffset);
    const riyaz: Record<string, number> = {};
    for (let i = 1; i < 21; i++) if (i <= 5 || (i * name.length) % 4 !== 0) riyaz[addDays(t, -i)] = 15 + ((i * 7 + name.length) % 4) * 15;
    return {
      id: id(),
      name,
      phone,
      guardian,
      course,
      level,
      joined: addDays(t, -joinedDaysAgo),
      monthlyFee: fee,
      paidUntil,
      slots,
      payments: [
        { id: id(), date: addDays(paidUntil, -30), amount: fee, months: 1, method: 'UPI' },
        { id: id(), date: addDays(paidUntil, -61), amount: fee, months: 1, method: 'Cash' },
      ],
      riyaz,
      color: avatarColors[n % avatarColors.length],
    };
  };

  const students: Student[] = [
    mk('Aarav Kulkarni', 'Hindustani Vocal', 'Intermediate', 2500, 18, [slot(2, '17:00'), slot(5, '17:00')], 420, '9800000001', 'Mrs. Kulkarni'),
    mk('Ishita Deshmukh', 'Ghazal & Light Music', 'Advanced', 3000, 3, [slot(1, '18:00', 90), slot(4, '18:00', 90)], 700, '9800000002'),
    mk('Rohan Patil', 'Harmonium', 'Beginner', 2000, -6, [slot(3, '16:00'), slot(6, '10:00')], 90, '9800000003', 'Mr. Patil'),
    mk('Meera Joshi', 'Hindustani Vocal', 'Beginner', 2000, 25, [slot(1, '07:00', 45), slot(3, '07:00', 45), slot(5, '07:00', 45)], 60, '9800000004', 'Mrs. Joshi'),
    mk('Kabir Shaikh', 'Ghazal & Light Music', 'Intermediate', 2500, -2, [slot(2, '19:00', 60, 'Online')], 300, '9800000005'),
    mk('Ananya Iyer', 'Sugam Sangeet', 'Intermediate', 2500, 0, [slot(4, '17:00'), slot(6, '11:00')], 200, '9800000006'),
    mk('Siddharth Kale', 'Hindustani Vocal', 'Advanced', 3500, 40, [slot(1, '19:30', 90), slot(3, '19:30', 90), slot(5, '19:30', 90)], 1100, '9800000007'),
    mk('Pooja Shinde', 'Harmonium', 'Intermediate', 2000, 11, [slot(2, '16:00'), slot(4, '16:00')], 240, '9800000008'),
    mk('Neel Bhosale', 'Sugam Sangeet', 'Beginner', 2000, -14, [slot(6, '09:00')], 45, '9800000009', 'Mr. Bhosale'),
    mk('Tanvi More', 'Ghazal & Light Music', 'Beginner', 2500, 6, [slot(0, '11:00', 60, 'Online'), slot(3, '18:00')], 120, '9800000010'),
  ];

  // Attendance for the last 21 days, following each student's timetable.
  const attendance: Record<string, Record<string, Mark>> = {};
  for (let i = 1; i <= 21; i++) {
    const date = addDays(t, -i);
    const d = dayOf(date);
    students.forEach((s, k) => {
      if (s.slots.some((sl) => sl.day === d)) {
        const r = (i * 3 + k * 5) % 11;
        attendance[date] = attendance[date] || {};
        attendance[date][s.id] = r === 0 ? 'A' : r === 7 ? 'L' : 'P';
      }
    });
  }

  return {
    version: VERSION,
    students,
    attendance,
    events: [
      {
        id: id(),
        title: 'Monthly Baithak',
        date: addDays(t, 6),
        time: '18:00',
        venue: 'Gurukul studio',
        entryFee: 0,
        capacity: 40,
        description: 'An intimate evening where students present what they have learnt this month. Parents and friends welcome.',
        bookings: [
          { id: id(), name: 'Aarav Kulkarni', seats: 3, paid: true },
          { id: id(), name: 'Meera Joshi', seats: 2, paid: true },
        ],
      },
      {
        id: id(),
        title: 'Ghazal Sandhya',
        date: addDays(t, 19),
        time: '19:00',
        venue: 'Ravindra Natya Mandir (sample venue)',
        sponsor: 'Swaranjali Music House (sample sponsor)',
        entryFee: 300,
        capacity: 150,
        description: 'An evening of ghazals presented by the Guru with senior students. Tabla and harmonium accompaniment.',
        bookings: [
          { id: id(), name: 'Ishita Deshmukh', seats: 4, paid: true },
          { id: id(), name: 'Walk-in: R. Mehta', seats: 2, paid: false },
          { id: id(), name: 'Siddharth Kale', seats: 5, paid: true },
        ],
      },
      {
        id: id(),
        title: 'Voice Culture Workshop',
        date: addDays(t, -12),
        time: '10:00',
        venue: 'Gurukul studio',
        entryFee: 500,
        capacity: 25,
        description: 'Breathing, voice throw and swar sadhana for all levels.',
        bookings: [
          { id: id(), name: 'Pooja Shinde', seats: 1, paid: true },
          { id: id(), name: 'Tanvi More', seats: 1, paid: true },
        ],
      },
    ],
    meetings: [
      { id: id(), title: 'Monthly parents meet', kind: 'Parents', date: addDays(t, 4), time: '11:00', agenda: 'Progress of each batch, upcoming Baithak, fee schedule.' },
      { id: id(), title: 'Staff meeting with accompanists', kind: 'Staff', date: addDays(t, 2), time: '15:00', agenda: 'Ghazal Sandhya rehearsal plan, tabla and harmonium schedule.' },
      { id: id(), title: 'Monthly review', kind: 'Monthly', date: addDays(t, -25), time: '16:00', agenda: 'Batch timings for the new month.' },
    ],
    instruments: [
      { id: id(), name: 'Tanpura (male, 4 string)', kind: 'Tanpura', lastService: addDays(t, -200), everyDays: 180, notes: 'Jawari check and string change.' },
      { id: id(), name: 'Harmonium (scale change, 3.5 octave)', kind: 'Harmonium', lastService: addDays(t, -300), everyDays: 365, notes: 'Reed tuning and bellows check.' },
      { id: id(), name: 'Tabla pair', kind: 'Tabla', lastService: addDays(t, -110), everyDays: 120, notes: 'Pudi tightening.' },
      { id: id(), name: 'Swarmandal', kind: 'Swarmandal', lastService: addDays(t, -20), everyDays: 90, notes: 'Re-string as needed.' },
      { id: id(), name: 'Studio sound system', kind: 'Sound', lastService: addDays(t, -40), everyDays: 120, notes: 'Mics, cables and speaker check.' },
    ],
    notices: [
      {
        id: id(),
        date: addDays(t, -1),
        kind: 'Raag',
        title: 'Raag of the week: Yaman',
        body: 'Aaroh: Ni Re Ga Ma(t) Dha Ni Sa\nAvroh: Sa Ni Dha Pa Ma(t) Ga Re Sa\nPakad: Ni Re Ga Re, Pa Re, Ni Re Sa\nPractise the aaroh-avroh slowly with tanpura for 15 minutes every day.',
      },
      { id: id(), date: addDays(t, -3), kind: 'Notice', title: 'Baithak next week', body: 'Every student will present one composition. Please confirm your piece with me by Friday.' },
    ],
    profile: {
      name: 'Sunita Rao',
      school: 'Gurukul',
      motto: 'संगीत साधना',
      instagram: '',
      title: 'Singer, composer and guru',
      lineage: '',
      bio: 'Welcome to the Gurukul. Here we learn music the traditional way, with patience, daily riyaz and joy.',
      phone: '',
      email: '',
      city: 'Mumbai',
      upi: '',
      achievements: [],
    },
    settings: { aiUrl: '', lang: 'en', speak: true },
    session: { role: null },
  };
}
