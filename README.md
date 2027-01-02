# Gurukul – Music School

A mobile app for running an Indian classical music school. One app with two views: the **Guru** runs the school, and **students** follow their classes, fees and practice.

**[Try the live demo](https://prayujmhaske-cpu.github.io/gurukul-demo/)** (made-up students, no sign-in)

Built with React Native (Expo), works on iPhone and Android, in English, Marathi and Hindi.

<p>
  <img src="docs/screenshots/01-welcome.jpg" width="180" alt="Welcome screen" />
  <img src="docs/screenshots/02-guru-home.jpg" width="180" alt="Guru home" />
  <img src="docs/screenshots/03-students.jpg" width="180" alt="Students and fee status" />
  <img src="docs/screenshots/04-timetable.jpg" width="180" alt="Timetable" />
  <img src="docs/screenshots/05-events.jpg" width="180" alt="Events" />
</p>

## Features

**For the Guru**
- Home dashboard: today's classes, fees collected this month, pending fees, and a "needs your attention" list
- Students: search, filter by Paid / Due soon / Expired, record payments, one-tap WhatsApp fee reminder
- Per-student weekly timings (studio or online), attendance %, riyaz minutes, payment history
- Day-by-day timetable and quick attendance (Present / Absent / Leave)
- QR code check-in for attendance
- Radar attendance (web demo only for now): shows nearby students on a radar and marks them present. The demo uses made-up students; the Bluetooth driver for the installed app is not built yet
- Events: concerts, baithaks and workshops with sponsors, entry fees, seats and bookings
- Monthly, staff and parents meetings with agenda
- Instrument care reminders (tanpura jawari, harmonium tuning, tabla)
- Notices and raag of the week

**For students**
- Next class, fee status with UPI payment, daily riyaz tracker with streak
- My classes and attendance, event booking, contact the Guru on WhatsApp

**AI assistant** in both views. It answers from the app's own data ("Who hasn't paid?", "When is my next class?") and can be linked to an n8n workflow for full AI answers.

## Design

- Palette from a night-time raag performance: indigo sky, marigold, peacock blue, sindoor red
- Rozha One and Mukta typefaces, which support Devanagari
- Greeting changes with the time of day and its raag
- Animated logo reveal, floating notes, haptics, and respects "reduce motion"

## Tech

- Expo SDK 58, Expo Router, TypeScript
- Local storage with AsyncStorage, optional live sync between phones through Supabase
- Expo Camera (QR check-in), Expo Audio, Expo Haptics

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iPhone). Press `w` to open it in the browser.

**Web demo build:** `EXPO_PUBLIC_DEMO=1 npx expo export --platform web`. It skips sign-in and shows a message instead of calling or messaging the sample numbers.

**Optional live sync:** copy `.env.example` to `.env`, add your own Supabase project URL and anon key, and run `supabase/setup.sql` in the Supabase SQL editor.

## Note

All people, phone numbers, events and sponsors in the app are sample data.

---

Built by [Prayuj Mhaske](https://github.com/prayujmhaske-cpu).
