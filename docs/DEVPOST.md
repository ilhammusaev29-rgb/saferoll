# Devpost submission text for Cosmo Hacks 2026

Ready to paste into the Devpost form. Fields on Devpost may be named slightly differently.

**Project name:** SafeRoll

**Tagline:** Live evacuation roll call for schools. No paper lists.

**Links**
- Live demo: https://saferoll.vercel.app
- GitHub (public): https://github.com/ilhammusaev29-rgb/saferoll
- Demo video: (add the link here after uploading)

## Inspiration

In January 2024 an earthquake shook Almaty and schools had to evacuate. When hundreds of students gather outside, the roll call still depends on paper class lists and shouted names. Teachers count one by one, the principal gets numbers from runners and phone calls, and parents get no information at all. The students nobody can find are exactly the ones who need attention first, and on paper they are found last.

## What it does

SafeRoll replaces the paper list with one shared live picture of the school.

- **Teachers** open the app on a phone at the assembly point, pick their class and tap **Here / Absent today / Not found** for each student. Big buttons, one hand. They enter the room where the lesson was and press **Class reported**.
- **The principal** sees one live screen: totals, a tile for every class, a timer since the alarm, and a red **Not found** list with the student's name, class and room.
- **Parents** enter a personal code and see only their own child's status. It updates by itself, so the school phone does not ring.
- **Drills:** after a drill, a report shows each class's evacuation time, the slowest classes and the total time for the school.
- Works in **Қазақша, Русский and English**.

## How we built it

Next.js (App Router) with TypeScript and Tailwind CSS on Vercel, and Supabase (Postgres, Row Level Security, Realtime). The only runtime dependency besides the framework is `@supabase/supabase-js`.

The browser never writes to tables. Every action is a `security definer` SQL function that stamps the time on the server, so device clocks cannot distort the evacuation times. The anonymous key can read only events and check-ins. Student names and parent codes are reachable only through functions, and the parent function returns one child.

The dashboard updates through Realtime with a polling fallback every three seconds, so it keeps working on a weak school network.

## Challenges

- Making the teacher screen fast enough for a stressful moment: one hand, large targets, and a rule that unchecked students become **Not found** when a class reports, so nobody is silently skipped.
- Keeping children's data private while the dashboard is public-read for Realtime. The answer was to expose only check-ins to the public key and move names and codes behind SQL functions. In this no-login demo the student list (fictional names, never parent codes) is still readable through `get_state()`; real sign-in per role is the first roadmap item.
- Testing realtime behaviour without a live database at first: we validated the SQL in an in-process Postgres before connecting Supabase.

## Accomplishments

A complete flow for three roles works end to end on a live deployment, with realtime updates, three languages and a drill report, and a design that stays readable under stress.

## What we learned

The hard part of an emergency tool is not the features, it is the defaults: server time, nobody skipped, and each role seeing only what they need.

## What's next

Real sign-in for each role, a school admin panel for importing classes, SMS or Telegram notifications to parents, QR check-in and an offline mode, and integration with school attendance systems.

## Built with

nextjs, typescript, tailwindcss, supabase, postgresql, vercel, realtime

## Theme fit

Tech for Student & Community Life: a school community (students, teachers, parents) and the one moment when the paper process fails them.

## AI use disclosure (required by the rules)

The author defined the idea, scope, roles, screens, data and privacy rules, and the demo scenario. **Claude Code** (Anthropic's AI coding agent) wrote the code, SQL, interface design and README under the author's direction, and deployed the demo. The demo video voice-over uses the open-source **Kokoro** text-to-speech model, and the music is synthesized by a script with no third-party samples.

## Built during the event

The first commit is dated December 20, 2026, after the build period opened. No prior work or earlier hackathon projects were reused.
