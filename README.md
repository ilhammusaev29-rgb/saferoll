# SafeRoll

**Real-time evacuation roll call for schools. No paper lists.**

Built for **Cosmo Hacks 2026**, track *Tech for Student & Community Life*.

**Live demo:** https://saferoll.vercel.app

<p align="center">
  <img src="docs/screenshots/2-principal-dashboard.png" alt="Principal's live dashboard during an alarm" width="760">
</p>

<p align="center">
  <img src="docs/screenshots/3-teacher-phone.png" alt="Teacher's phone screen" width="190">
  <img src="docs/screenshots/4-parent-looking.png" alt="Parent view: child not found yet" width="190">
  <img src="docs/screenshots/5-parent-found.png" alt="Parent view: child evacuated" width="190">
</p>

Teachers check students in at the assembly point from their phones, the principal sees the whole school on one live screen, and parents see the status of their own child. In a drill, SafeRoll also produces a timing report for every class.

## Try it in 2 minutes

No sign-up. All three roles work from the same link, so you can use two browser tabs (or a laptop and a phone).

1. Open https://saferoll.vercel.app and press **Start drill**. The timer starts on the server.
2. In a second tab open `/teacher`, pick class **10Б**, enter a room, tap **Here** for a few students and **Not found** for one, then press **Class reported**.
3. Back on `/dashboard`: the class tile, the numbers and the red **Not found** list (name, class, room) change without a reload.
4. Open `/parent` and enter the demo code `S6FX69` (student of 9А). Mark that student on the teacher screen and watch the parent screen change on its own.
5. Press **End drill** to see the report: time per class, slowest classes, total evacuation time. Switch the language (ҚАЗ / РУС / ENG) at any time.

The demo database is shared, so someone else may be testing at the same time. **Reset demo** (home page or dashboard) brings it back to a clean state.

## The problem

In January 2024 an earthquake shook Almaty, and schools had to evacuate. When hundreds of students gather outside, the roll call still depends on paper class lists and shouted names. Teachers do the count one by one, the principal gets numbers by runner or phone call, and parents get no information at all. The students nobody can find are exactly the ones that need the most attention, and on paper they are discovered last.

## The solution

SafeRoll replaces the paper list with one shared live picture of the school:

| Role | Screen | What they do |
|---|---|---|
| Teacher | `/teacher` (phone) | Picks their class, taps **Here / Absent today / Not found** for each student, enters the room where the lesson was, presses **Class reported**. |
| Principal | `/dashboard` (laptop) | Sees totals, a grid of classes (waiting / reported / students missing), a red **Not found** list with class and room, and a timer since the alarm began. Updates without reloading. |
| Parent | `/parent/[code]` | Enters the student's personal code and sees only their own child's status and the time of check-in. |
| Drill | `/dashboard` | After a drill, a report shows each class's evacuation time, the slowest classes and the total school time. |

## Features

- Start an **alarm** or a **drill** from the home page. The event timer uses server time, so device clocks do not matter.
- Phone-first teacher screen: big buttons, bottom action bar within thumb reach, "mark all unchecked as Here" shortcut.
- Unchecked students are recorded as **Not found** when a class reports, so nobody is silently skipped.
- Live principal dashboard through Supabase Realtime, with a 3-second polling fallback if the socket drops.
- Parent view exposes one child only, through a dedicated database function.
- Drill report with per-class bars, a top-3 of slowest classes and total evacuation time.
- Three languages: **Қазақша / Русский / English**, with a small built-in dictionary and no i18n library.
- **Reset demo** button that clears the current event so a scenario can be replayed.

## Tech stack

- Next.js (App Router), TypeScript, Tailwind CSS
- Supabase: Postgres, Row Level Security, Realtime
- Vercel for hosting
- The only runtime dependency besides the framework is `@supabase/supabase-js`

## How it works

- Tables: `schools`, `classes`, `students`, `events`, `checkins` (see `supabase/schema.sql`).
- The browser never writes to tables directly. Every action is a `security definer` SQL function (`start_event`, `mark_student`, `report_class`, `parent_status`, ...). The server stamps all times.
- The anonymous key can read only `events` and `checkins` (needed for Realtime). Student names and parent codes are reachable only through the functions, and `parent_status(code)` returns one child.
- Pages load the whole state with a single `get_state()` call and refetch when Realtime reports a change.

## Run locally

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor** run `supabase/schema.sql`, then `supabase/seed.sql`. The seed creates one school, six classes (9А, 9Б, 10А, 10Б, 11А, 11Б) and 103 fictional students.
3. Copy `.env.example` to `.env.local` and fill in **Project URL** and the **anon public key** (Project Settings, API).
4. Install and start:

   ```bash
   npm install
   npm run dev
   ```

5. Open http://localhost:3000.

Demo parent codes (one per class): `S6FX69` (9А), `5RPZX5` (9Б), `RXFKNJ` (10А), `3JJW65` (10Б), `2Z67T4` (11А), `CQSUUN` (11Б).

To regenerate the seed: `node supabase/gen-seed.mjs`.

## Deploy to Vercel

1. Push the repository to GitHub.
2. Import it in [vercel.com/new](https://vercel.com/new).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under Environment Variables.
4. Deploy.

## Cosmo Hacks 2026: build period and AI use

**Built during the event.** The repository was created and all code was written after the Cosmo Hacks build period opened (first commit on December 20, 2026, see the commit history). No code from earlier projects or earlier hackathons was reused.

**AI use disclosure.**
- The author came up with the idea and defined the scope: the three roles, the screens, the data and privacy rules, the languages and the demo scenario.
- **Claude Code** (Anthropic's AI coding agent) wrote the application code, the SQL schema and seed generator, the interface design and the README under the author's direction. It also deployed the demo (Supabase and Vercel) and produced the demo-video tooling.
- The demo video voice-over is generated locally with the open-source **Kokoro** text-to-speech model. The background music is synthesized by a script, with no third-party samples.

**Theme fit: Tech for Student & Community Life.** SafeRoll serves students, teachers and parents in a school community in the one moment when the existing process (a paper list) fails them.

## Demo version limits

This is a hackathon demo. There is **no login**: the role is chosen on the home page, and anyone with the link can start an alarm, open any screen and read the list of (fictional) student names. Parent codes are never returned in bulk. A real deployment needs sign-in for each role (teachers limited to their own class, principal and administrators with full access, parents tied to their child's code through a verified phone number or school account), plus audit logging for every change.

## Roadmap

- Role-based authentication and a school admin panel for importing classes and students.
- Parent notifications by SMS or Telegram the moment a child is checked in.
- QR codes on the class register for faster check-in, and an offline mode that syncs when the connection returns.
- Integration with the school information system and attendance, so "absent today" is filled in automatically.
- Heat map of slow classes across many drills, with exportable PDF reports for the safety officer.
- Support for several schools and emergency services access.
