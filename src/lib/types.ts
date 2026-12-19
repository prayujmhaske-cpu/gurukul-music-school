export type Mode = 'Studio' | 'Online';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type Mark = 'P' | 'A' | 'L'; // present, absent, leave

export type Slot = { id: string; day: number; start: string; mins: number; mode: Mode };

export type Payment = { id: string; date: string; amount: number; months: number; method: string };

export type Student = {
  id: string;
  name: string;
  phone: string;
  guardian?: string;
  course: string;
  level: Level;
  joined: string;
  monthlyFee: number;
  paidUntil: string;
  slots: Slot[];
  payments: Payment[];
  riyaz: Record<string, number>; // date -> minutes
  color: string;
};

export type Booking = { id: string; name: string; studentId?: string; seats: number; paid: boolean };

export type EventItem = {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  sponsor?: string;
  entryFee: number;
  capacity: number;
  description: string;
  bookings: Booking[];
};

export type MeetingKind = 'Monthly' | 'Staff' | 'Parents';
export type Meeting = { id: string; title: string; kind: MeetingKind; date: string; time: string; agenda: string };

export type Instrument = { id: string; name: string; kind: string; lastService: string; everyDays: number; notes: string };

export type Notice = { id: string; date: string; title: string; body: string; kind: 'Raag' | 'Notice' };

export type Profile = {
  name: string;
  school: string;
  motto: string;
  instagram: string;
  title: string;
  lineage: string;
  bio: string;
  phone: string;
  email: string;
  city: string;
  upi: string;
  achievements: string[];
};

export type Settings = {
  aiUrl: string;
  lang?: 'en' | 'mr' | 'hi';
  speak?: boolean;
  sound?: boolean;
  checkinMins?: number; // how long code check-in stays open
  feeReminderDays?: number; // remind this many days before fees are due
  notify?: { classes?: boolean; fees?: boolean; events?: boolean; riyaz?: boolean };
};

/** A live code check-in the Guru has opened for today's classes. */
export type Checkin = {
  date: string;
  secret: string;
  startedAt: number;
  endsAt: number;
  batch: string; // a class start time like '18:00', or 'all'
  checkedIn: Record<string, number>; // studentId -> time
};

export type Session = { role: 'owner' | 'student' | null; studentId?: string };

export type State = {
  version: number;
  students: Student[];
  attendance: Record<string, Record<string, Mark>>; // date -> studentId -> mark
  events: EventItem[];
  meetings: Meeting[];
  instruments: Instrument[];
  notices: Notice[];
  profile: Profile;
  settings: Settings;
  checkin?: Checkin | null;
  session: Session;
};
