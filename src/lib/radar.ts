import { DEMO } from './links';

/** One phone heard nearby. `signal` runs from 0 (barely heard) to 1 (right next to the Guru). */
export type Seen = { id: string; signal: number };

/** Weaker than this is probably another room, so it is shown but never marked present. */
export const IN_ROOM = 0.35;

/**
 * Finds students' phones near the Guru's phone.
 *
 * A real driver needs Bluetooth Low Energy in an installed app: each student's phone sends out
 * a code that changes with every session, and the Guru's phone listens and measures how strong
 * it is. Browsers and Expo Go cannot do this, so until that driver exists the radar appears
 * only in the web demo, with made-up students.
 */
export type RadarDriver = { start: (expected: string[], others: string[], onSeen: (s: Seen) => void) => () => void };

const demoDriver: RadarDriver = {
  start(expected, others, onSeen) {
    // With three or more students, leave the last one unfound to show what an absent student looks like.
    const here = expected.length >= 3 ? expected.slice(0, -1) : expected;
    const plan: Seen[] = [
      ...here.map((id, i) => ({ id, signal: 0.9 - (i % 4) * 0.14 })),
      ...others.slice(0, 2).map((id, i) => ({ id, signal: i === 0 ? 0.62 : 0.2 })),
    ];
    const timers = plan.map((s, i) => setTimeout(() => onSeen(s), 1500 + i * 1100));
    return () => timers.forEach(clearTimeout);
  },
};

export const radarDriver: RadarDriver | null = DEMO ? demoDriver : null;
