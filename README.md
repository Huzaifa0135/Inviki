# Inviki

Inviki is a free prompt-to-video tool for everyone. Write a prompt in simple words and get a complete video with real clips, captions, voice and music. No credits, no watermark and no generation limit. Made for students, teachers, shops, real-estate sellers and small businesses. No AI video model, not animation; code assembles your video.

**Put your prompt in, get a complete video out.**

## Tech stack

- **Next.js** (App Router) + **React**
- **TypeScript**
- **Tailwind CSS**
- **PostgreSQL** + **Prisma** (saved projects, scenes, generation history)
- Browser **Canvas + MediaRecorder** for MP4/WebM export, **Web Audio** for generated music, **SpeechSynthesis** for voice preview
- 115 real stock clips in `public/clips/` (MP4 + JPG poster each)

## How it works

1. **Write your prompt** — English or Roman Urdu, simple words.
2. **Check your scenes** — Inviki analyzes the prompt (subject, action, place, mood, type), shows an "Inviki understood" line, builds a scene plan by code, and matches real moving clips through a relevance gate. Unrelated clips are blocked; if the exact subject is not in the library, Inviki says so honestly with a closest-clip note instead of showing an irrelevant video.
3. **Watch & download** — preview with captions and voice, then download a free MP4/WebM with captions and generated music. No credits, no watermark, no generation limit.

There are no example prompts or example videos in the app. The user writes their own prompt.

## Run it locally (Windows, `G:\inviki`)

Requirements: Node.js 20+ and Docker Desktop (only for PostgreSQL).

```powershell
cd G:\inviki
npm install
copy .env.example .env
docker compose up -d
npm run db:migrate
npm run dev
```

Then open <http://localhost:3000>.

### Without the database

Video generation, preview and download work fully without PostgreSQL:

```powershell
cd G:\inviki
npm install
npm run dev
```

Only **Save to PostgreSQL** / saved-project listing needs `DATABASE_URL` in `.env` plus the database running and migrated. The app shows a clear message when the database is not connected; it never blocks generation.

### Production build

```powershell
npm run build
npm start
```

## Project structure

```text
app/
  page.tsx              Studio page
  layout.tsx            Metadata + shell
  globals.css           Tailwind + white/emerald theme tokens
  api/projects/route.ts GET list / POST save projects (PostgreSQL)
components/
  Studio.tsx            3-step studio UI, scene cards, preview player
lib/
  engine.ts             Prompt analysis, relevance gate, scene plan,
                        clip catalog, 68-prompt regression tests
  exporter.ts           Canvas + MediaRecorder MP4/WebM export + music
  prisma.ts             Prisma client, graceful no-database handling
prisma/
  schema.prisma         Project, Scene, Generation models
public/clips/           115 clips (MP4 + JPG)
docker-compose.yml      Local PostgreSQL 16
.env.example            DATABASE_URL template
scripts/engine-test.ts  Engine regression + smoke test
```

## Database

`prisma/schema.prisma` defines:

- `Project` — title, prompt, type, format, duration, brand colour, job fields, social caption
- `Scene` — position, label, caption, voice line, clip id/title, honest note, duration, relevance, gate result
- `Generation` — generation history rows

Rendered video files are **not** stored in the database; export happens on the user's device.

## Tests

```powershell
npm run test:engine
npm run typecheck
npm run build
```

The engine test runs the embedded 68-prompt regression set (people, animals, places, actions, jobs, promos, lessons, facts, Roman Urdu, misspellings, unusual combos) plus smoke prompts.

## Honest limits

- Clip library is 115 bundled stock clips. Exact subjects outside the library (for example lion, doctor, robot, astronaut) get an honest closest-clip note with neutral/context clips — never an unrelated video presented as success.
- Scene words are rule-based and editable; there is no AI video model and no AI script model.
- Voice plays in preview; the downloaded file currently contains captions + generated music, not the voice.
- Export renders in real time on the user's device; keep the tab open. MP4 is used when the browser supports it, otherwise WebM.
- Saving projects needs PostgreSQL running and migrated; generation does not.
