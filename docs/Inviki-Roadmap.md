# Inviki — Complete Roadmap Plan

**Product:** Inviki (InVideo + Fliki mesh) — "Put your prompt in, get a complete video out."
**Tagline:** Write a prompt. Get a complete video. Free forever — no credits, no watermark.
**Locked by Muhammad Huzaifa on 27 December 2026. His idea is the main focus; do not change the purpose.**

## 1. Product promise (never change)
- Free prompt-to-video generation tool for general users: students, teachers, shops, real-estate sellers, small businesses, social-media users. Not YouTuber-only.
- Not an animation tool. Scenes use real video clips (free stock or user uploads).
- No AI model generates the video. Code processes the prompt into a scene plan and assembles clips, captions, voice and music.
- No credits, no watermark, no generation limit. Rendering mainly on the user's device keeps it free.
- Existing products are paid/credit-based; Inviki's difference is free + unlimited retries + correct clips + Pakistani jobs.

## 2. How Inviki works
Prompt + type/duration/format/language → prompt processing (intent lock, English + Roman Urdu keywords) → editable scene plan (script line, on-screen text, clip, duration, caption) → user approves/swaps/uploads per scene → preview with captions/voice/music → in-browser MP4 render/download. One pre-written engine executes the scene plan; no new code is written/run per prompt.

## 3. Roadmap

### Phase 0 — Done (27 Dec 2026)
- Idea locked, differentiation research, name locked: Inviki.
- Demo space built: prompt, scene plan, 19 sample clips, swap/upload, captions, voice preview, in-browser MP4 export.
- House-for-sale wrong-clip bug fixed (intent lock, type-priority matching, stale-preview warning); huzaifa retest pending.

### Phase 1 — MVP (today, 27 Dec 2026)
Goal: a usable Inviki MVP huzaifa can test end to end.
- Inviki branding + tagline everywhere in the space.
- No example prompts or example videos in the product (huzaifa, 27 Dec 2026): clean empty prompt box, user writes his own prompt and gets the video; clip library is internal engine source only.
- Prompt with video type (Promo, Lesson, Explainer, Listing, Facts), duration, vertical/horizontal format, caption style.
- Optional job fields: business/brand name, price, location, phone/WhatsApp — shown as end-screen CTA when filled.
- Intent lock: selected type wins; English + Roman Urdu keywords (house, bungalow, ghar, plot, dukaan, academy); stale-preview warning after prompt edits.
- Editable scene plan: on-screen text + voice line per scene, swap clip, upload own clip/photo per scene.
- Brand color choice applied to captions/CTA; free brand kit basics (name, phone, color), no watermark.
- Preview player: captions, progress, play/pause/restart, scene indicator, browser voice preview (labelled preview-only until export voice lands).
- In-browser MP4 download, free, no watermark, unlimited retries.
- Caption + hashtags text generated from the prompt, one-tap copy.
- Honest limits labelled in-product: sample clip library size, rule/template script, voice preview not yet in export.
Acceptance test: shoe-shop promo, house-for-sale listing, science lesson and facts prompts each produce correct-type scenes and a downloadable MP4; mobile layout has no overflow.

### Phase 2 — Core engine hardening (Week 1 after MVP approval)
- Scene-plan format documented as the single source of truth (JSON): scenes, clips, text, voice, captions, music, brand, format.
- Larger free stock library integration (Pixabay first; recheck API terms/limits before building; Pexels only if API access reopens).
- Relevance check per scene + one-tap "wrong clip" alternatives.
- Regenerate one scene only; local project save/version history in browser.
- 720p lite mode for low-end phones; resume after interruption.
- Script/voice rule decision by huzaifa (AI for script/voice only, no AI anywhere, or user-written script) implemented exactly as chosen.

### Phase 3 — Voice in export + Pakistani jobs (Week 2)
- Voice included in exported MP4: record own voice per scene first; local/browser TTS options; music ducking under voice. Never label preview-only voice as exported.
- Job templates with structured fields: shop sale, house/plot listing (price/area/location/WhatsApp CTA), academy admission, restaurant offer, tuition lesson, product promo.
- PKR formatting, Urdu/English bilingual captions, Roman Urdu prompt understanding expanded.
- Own-media-first flow: user photos/clips/logo arranged by code, staying on device; stock fills gaps only.

### Phase 4 — One prompt, complete pack + safety (Week 3)
- Same scene plan exports vertical reel, horizontal video, square post, thumbnail image, caption text and hashtags.
- Commercial-safe checker: licence label per clip/music/font, export rights/credits sheet, trademark warning.
- Variety engine: no repeated clips/captions across videos, hook-first structure by type, beat-aware cuts, light color grading.

### Phase 5 — Real product build (Weeks 4–6)
- Move MVP into huzaifa's own stack/repo after his testing and approval (branch/PR, exact tested version, no compromise).
- Public website: landing page with Inviki promise, examples, honest limits, privacy note (media stays on device).
- Domain + trademark final check for Inviki before public launch; secure domain/social handles.
- Analytics that respect privacy: counts of videos made by type, export success rate, wrong-clip rate. No storing rendered videos on server.

### Phase 6 — Desktop + cloud fallback (later)
- Desktop companion app: same scene-plan format, local FFmpeg, unlimited long/4K rendering on user's PC.
- Small cloud queue only as fallback for weak devices: fair waiting, never credits.
- Longer videos (3–10 minutes) after core quality is proven.

### Phase 7 — Growth without breaking the promise
- Free forever core stays free. Optional income only from services that do not limit generation: done-for-you video packs for shops/academies/real-estate, custom brand kits, training/support for institutes, self-hosted version for institutes.
- Never: credits, watermark removal paywall, export limits.

## 4. Success measures
- Correct-clip rate: house prompt never shows shoes (intent-lock tests pass).
- Export success: MP4 downloads on desktop + phone.
- Time to first video: under 2 minutes from prompt to preview.
- Repeat use: user makes a second video without help.

## 5. Risks and honest limits
- Free stock library size/licence terms can change; recheck before each integration.
- Browser rendering depends on device power; lite mode + desktop app are the answer, not credits.
- Rule/template script quality is limited until huzaifa chooses the script/voice rule.
- Name Inviki needs domain/trademark clearance before public launch.

## 6. Open decisions (huzaifa's queue)
1. Script/voice AI rule.
2. Retest fixed House-for-sale demo / MVP and approve direction.
3. Domain choice after clearance check.

## Strategy decision confirmed (27 Dec 2026, evening)
After reviewing model-hub options, huzaifa confirmed his own plan is good: **use coding for video generation** as Inviki's main engine. Reason: depending on external free models exposes limits and weakness and does not feel like his own professional product. External AI models, if ever added, are optional enhancement only — never the core, never a dead end. Next strength step for the coding engine: live free stock-library search (millions of real clips) instead of the small built-in library, stronger prompt understanding/scene planning, voice in export, and effects/transitions — keeping free, no credits, no watermark.

## MVP approval (27 Dec 2026, evening)
huzaifa tested the polished coding-engine version (115 clips) and approved it: "ok this version is good it send ralevent responses according to the prompt". Next step pending his choice: put this approved version into his Inviki repo, and/or Phase 2 (live stock search with API key, voice in export).

## Web version locked (27 Dec 2026, evening)
huzaifa locked this web version: white+emerald professional UI, coding-based generation, 115-clip library, relevance gate with 68-prompt regression test, simple 3-step flow, no example prompts/videos. Progress vs masterplan at lock: Phase 0 done, Phase 1 MVP done, Phase 2 partial (library/relevance done; live stock search, local save/version history, lite mode, script/voice rule pending), Phase 3 partial (job fields/CTA done; voice-in-export, full job templates, bilingual captions pending), Phases 4-7 pending. Overall roughly 30% of masterplan; MVP core is complete and approved.
