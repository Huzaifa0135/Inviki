# Inviki

Inviki is a free prompt-to-video tool for everyone. Write a prompt in simple words and get a complete video with real clips, captions, voice and music. No credits, no watermark and no generation limit. Made for students, teachers, shops, real-estate sellers and small businesses. No AI video model, not animation; code assembles your video.

**Put your prompt in, get a complete video out.**

## Tech stack

- **Next.js** (App Router) + **React**
- **TypeScript**
- **Tailwind CSS**
- **PostgreSQL** + **Prisma** (saved projects, scenes, generation history)
- **Video generation technology (latest browser stack):**
  - **WebCodecs** (`VideoDecoder`/`VideoEncoder`/`AudioEncoder`) via **Mediabunny 1.66.8** — frame-accurate clip decoding, H.264 + AAC encoding and true MP4 muxing (fast-start), faster than real time where the device allows
  - **Web Worker + OffscreenCanvas** — decoding, compositing (cover-fit, crossfades, captions, CTA) and encoding run off the main thread, so the studio UI stays smooth
  - **WebGPU (WGSL shader)** colour grade — saturation/contrast lift, split tone, vignette; automatic Canvas-filter fallback where WebGPU is unavailable
  - **OPFS (Origin Private File System)** — clips cached after first use and the last export saved in private browser storage; nothing is uploaded
  - **MediaRecorder + Canvas** realtime fallback for browsers without WebCodecs (honest in-app message), **Web Audio** generated music, **SpeechSynthesis** voice preview
- 115 real stock clips in `public/clips/` (MP4 + JPG poster each)

## How it works

1. **Write your prompt** — English or Roman Urdu, simple words.
2. **Check your scenes** — Inviki analyzes the prompt (subject, action, place, mood, type), shows an "Inviki understood" line, builds a scene plan by code, and matches real moving clips through a relevance gate. Unrelated clips are blocked; if the exact subject is not in the library, Inviki says so honestly with a closest-clip note instead of showing an irrelevant video.
3. **Watch & download** — preview with captions and voice, choose resolution, then download a free MP4 with captions and generated music. No credits, no watermark, no generation limit.

## Resolution / quality

| Option | Vertical 9:16 | Horizontal 16:9 | Square 1:1 | Video bitrate |
|---|---|---|---|---|
| HD 720p | 720×1280 | 1280×720 | 720×720 | 4–5 Mbps |
| **Full HD 1080p (default)** | **1080×1920** | **1920×1080** | **1080×1080** | 8–10 Mbps |
| 4K | 2160×3840 | 3840×2160 | 2160×2160 | 20–24 Mbps |

Captions and the end-screen are rendered at the full target resolution, so text stays sharp at every size. 4K needs a powerful device/browser and creates a large file; if the encoder rejects 4K, Inviki automatically retries Full HD 1080p and says so. Honest note: some source clips are lower resolution than the output, so Full HD/4K output is an enhanced/upscaled canvas with sharp captions and grading — not native 4K source detail.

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
  exporter.ts           Export orchestration: WebCodecs fast path,
                        resolution table, MediaRecorder fallback
  export-worker.ts      Web Worker: Mediabunny decode/composite/encode
  gpu-grade.ts          WebGPU WGSL colour grade + canvas fallback
  opfs-cache.ts         OPFS clip cache + last-export storage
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
- Fast WebCodecs export needs a Chromium-based browser or Safari with WebCodecs; other browsers use the realtime MediaRecorder fallback (keep the tab open) and the app says which engine made the file. Export speed depends on the device GPU/encoder.
- WebGPU grading is used where available (Chrome/Edge, newer Safari); otherwise the same look is approximated with canvas filters.
- 4K encoding may be rejected by weaker devices; Inviki then retries 1080p automatically. Source clips may be lower resolution than the chosen output (enhanced/upscaled output, sharp captions).
- Saving projects needs PostgreSQL running and migrated; generation does not.
