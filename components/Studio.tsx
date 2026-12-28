"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  alternativeClips,
  buildSocialTextFor,
  clipPosterSrc,
  clipVideoSrc,
  generatePlan,
  getClip,
  type JobFields,
  type Scene,
  type VideoPlan,
  type VideoType,
} from "@/lib/engine";
import { exportVideo, RESOLUTIONS, type ExportFormat, type ExportResolution, type ExportResult } from "@/lib/exporter";

const BRAND_SWATCHES = ["#059669", "#0ea5e9", "#7c3aed", "#db2777", "#ea580c", "#111827"];
const TYPE_OPTIONS: { value: VideoType | "auto"; label: string }[] = [
  { value: "auto", label: "Auto (match my prompt)" },
  { value: "story", label: "Story / everyday scene" },
  { value: "promo", label: "Promo / ad" },
  { value: "listing", label: "House listing" },
  { value: "lesson", label: "Lesson" },
  { value: "explainer", label: "Explainer" },
  { value: "facts", label: "Facts video" },
];

interface SavedProject {
  id: string;
  title: string;
  prompt: string;
  type: string;
  createdAt: string;
}

export default function Studio() {
  const [prompt, setPrompt] = useState("");
  const [type, setType] = useState<VideoType | "auto">("auto");
  const [duration, setDuration] = useState(30);
  const [format, setFormat] = useState<ExportFormat>("vertical");
  const [resolution, setResolution] = useState<ExportResolution>("1080p");
  const [captionStyle, setCaptionStyle] = useState("dark");
  const [job, setJob] = useState<JobFields>({ brand: "", price: "", location: "", phone: "" });
  const [brandColor, setBrandColor] = useState("#059669");
  const [plan, setPlan] = useState<VideoPlan | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [generatedFor, setGeneratedFor] = useState("");
  const [error, setError] = useState("");
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const [dbMessage, setDbMessage] = useState("");
  const [dbConfigured, setDbConfigured] = useState<boolean | null>(null);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [saveStatus, setSaveStatus] = useState("");
  const cancelExportRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const inputsKey = useMemo(
    () => JSON.stringify({ prompt: prompt.trim(), type, duration, format }),
    [prompt, type, duration, format]
  );
  const stale = Boolean(plan && generatedFor && generatedFor !== inputsKey);
  const socialText = useMemo(
    () => (plan ? buildSocialTextFor(plan, job) : ""),
    [plan, job]
  );
  const hasCTA = Boolean(job.brand || job.price || job.location || job.phone);
  const currentScene = scenes[current];

  const loadProjects = useCallback(async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      setDbConfigured(Boolean(data.databaseConfigured));
      setDbMessage(data.message ?? "");
      setSavedProjects(data.projects ?? []);
    } catch {
      setDbConfigured(false);
      setDbMessage("Could not check the database. Video generation still works.");
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const speak = useCallback(
    (text: string) => {
      if (!voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    },
    [voiceOn]
  );

  const stopPreview = useCallback(() => {
    setPlaying(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    videoRef.current?.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const playFrom = useCallback(
    (index: number, sceneList: Scene[]) => {
      if (!sceneList[index]) {
        stopPreview();
        return;
      }
      setCurrent(index);
      setPlaying(true);
      speak(sceneList[index].voice);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (index + 1 < sceneList.length) playFrom(index + 1, sceneList);
        else stopPreview();
      }, sceneList[index].duration * 1000);
    },
    [speak, stopPreview]
  );

  useEffect(() => {
    if (playing) void videoRef.current?.play().catch(() => undefined);
  }, [current, playing, scenes]);

  function handleGenerate() {
    const raw = prompt.trim();
    if (!raw) {
      setError("Write your prompt first — in simple words, English or Roman Urdu.");
      return;
    }
    setError("");
    stopPreview();
    setExportResult(null);
    setExportStatus("");
    setSaveStatus("");
    // Clear the old video completely, then build only from this prompt.
    setPlan(null);
    setScenes([]);
    const nextPlan = generatePlan(raw, { type, duration, job });
    setPlan(nextPlan);
    setScenes(nextPlan.scenes);
    setCurrent(0);
    setGeneratedFor(inputsKey);
    playFrom(0, nextPlan.scenes);
  }

  function updateScene(index: number, patch: Partial<Scene>) {
    setScenes((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function changeClip(index: number) {
    if (!plan) return;
    const scene = scenes[index];
    const alternatives = alternativeClips(plan.prompt, plan.type, scene.label, scene.clipId);
    if (!alternatives.length) {
      updateScene(index, {
        note: "No other relevant clip for this scene in the library yet — the relevance gate blocked unrelated clips.",
      });
      return;
    }
    const next = alternatives[0];
    updateScene(index, { clipId: next.id, clipTitle: next.title, note: "" });
  }

  async function handleExport() {
    if (!plan || !scenes.length || stale || exporting) return;
    stopPreview();
    cancelExportRef.current = false;
    setExporting(true);
    setExportResult(null);
    setExportProgress(0);
    try {
      const result = await exportVideo({
        scenes,
        format,
        resolution,
        captionStyle,
        brandColor,
        job,
        topic: plan.topic,
        mood: plan.mood,
        onProgress: (fraction, status) => {
          setExportProgress(fraction);
          setExportStatus(status);
        },
        isCancelled: () => cancelExportRef.current,
      });
      setExportResult(result);
      setExportStatus("Your video is ready — free, no watermark.");
    } catch (e) {
      setExportStatus(e instanceof Error ? e.message : "Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  async function handleSave() {
    if (!plan || !scenes.length) return;
    setSaveStatus("Saving to PostgreSQL…");
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: plan.title,
          prompt: plan.prompt,
          type: plan.type,
          format,
          duration,
          brandColor,
          job,
          socialText,
          scenes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveStatus(data.message ?? "Could not save the project.");
        return;
      }
      setSaveStatus("Saved to PostgreSQL ✓");
      void loadProjects();
    } catch {
      setSaveStatus("Could not reach the server to save. Generation still works.");
    }
  }

  async function copySocial() {
    try {
      await navigator.clipboard.writeText(socialText);
      setCopyStatus("Copied ✓ Paste it with your video.");
    } catch {
      setCopyStatus("Select the text and copy it manually.");
    }
  }

  const selectClass =
    "w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2.5 text-sm font-medium text-emerald-950 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/25";
  const inputClass = selectClass;
  const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-emerald-900/60";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      {/* Header */}
      <header className="flex flex-wrap items-center gap-4 py-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg shadow-emerald-600/25"
            style={{ backgroundColor: brandColor }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
              <path d="M7 4.8v14.4c0 .9 1 1.5 1.8 1L20 13a1.15 1.15 0 0 0 0-2L8.8 3.8C8 3.3 7 3.9 7 4.8Z" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-black leading-none text-emerald-950">Inviki</p>
            <p className="mt-1 text-sm text-emerald-900/60">
              Put your prompt in, get a complete video out.
            </p>
          </div>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          {["Free forever", "No credits", "No watermark"].map((label) => (
            <span
              key={label}
              className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900"
            >
              {label}
            </span>
          ))}
        </div>
      </header>

      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-emerald-100/70 px-6 py-10 text-center shadow-sm ring-1 ring-emerald-900/5 sm:px-10">
        <h1 className="text-4xl font-black tracking-tight text-emerald-950 sm:text-5xl">
          Write a prompt. <span className="text-emerald-600">Get a complete video.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-emerald-900/70 sm:text-lg">
          Real clips, captions, voice and music — generated by code, free for everyone.
          No AI video model, not animation.
        </p>
        <ol className="mx-auto mt-8 grid max-w-3xl grid-cols-3 gap-2 sm:gap-3">
          {["Write your prompt", "Check your scenes", "Watch & download"].map((step, i) => (
            <li
              key={step}
              className="rounded-2xl bg-white/80 px-2 py-3 text-xs font-bold text-emerald-950 shadow-sm ring-1 ring-emerald-900/5 sm:text-sm"
            >
              <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      {/* Step 1 */}
      <section className="mt-6 rounded-3xl bg-white p-6 shadow-xl shadow-emerald-900/5 ring-1 ring-emerald-900/5 sm:p-8">
        <h2 className="text-xl font-black text-emerald-950">
          <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm text-white">1</span>
          Write your prompt
        </h2>
        <label className={`${labelClass} mt-5`} htmlFor="prompt">
          Your prompt
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") handleGenerate();
          }}
          rows={3}
          placeholder="Write your prompt here…"
          className="w-full resize-y rounded-2xl border border-emerald-900/15 bg-emerald-50/40 px-4 py-3 text-base text-emerald-950 outline-none placeholder:text-emerald-900/40 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/25"
        />
        {error && (
          <p role="alert" className="mt-2 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}
        {stale && (
          <p role="alert" className="mt-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
            Your prompt changed — the video below is outdated. Press Generate video to make the new one. Download is blocked until then.
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div>
            <label className={labelClass} htmlFor="type">Video type</label>
            <select id="type" className={selectClass} value={type} onChange={(e) => setType(e.target.value as VideoType | "auto")}>
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="duration">Duration</label>
            <select id="duration" className={selectClass} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>60 seconds</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="format">Format</label>
            <select id="format" className={selectClass} value={format} onChange={(e) => setFormat(e.target.value as ExportFormat)}>
              <option value="vertical">Vertical 9:16</option>
              <option value="horizontal">Horizontal 16:9</option>
              <option value="square">Square 1:1</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="resolution">Resolution</label>
            <select id="resolution" className={selectClass} value={resolution} onChange={(e) => setResolution(e.target.value as ExportResolution)}>
              <option value="720p">{RESOLUTIONS["720p"][format].label}</option>
              <option value="1080p">{RESOLUTIONS["1080p"][format].label} (recommended)</option>
              <option value="4k">{RESOLUTIONS["4k"][format].label}</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="captions">Captions</label>
            <select id="captions" className={selectClass} value={captionStyle} onChange={(e) => setCaptionStyle(e.target.value)}>
              <option value="dark">Dark caption bar</option>
              <option value="brand">Brand colour bar</option>
              <option value="none">Text only</option>
            </select>
          </div>
        </div>

        {resolution === "4k" && (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
            4K needs a powerful device/browser and makes a large file. If your device rejects 4K encoding, Inviki automatically retries Full HD 1080p. Source clips may be lower resolution, so 4K is an enhanced/upscaled output with sharp captions — not native 4K source detail.
          </p>
        )}
        <details className="mt-5 rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-900/5">
          <summary className="cursor-pointer text-sm font-bold text-emerald-950">
            More options (optional — you can skip this)
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelClass} htmlFor="brand">Business / brand name</label>
              <input id="brand" className={inputClass} value={job.brand} onChange={(e) => setJob({ ...job, brand: e.target.value })} placeholder="Optional" />
            </div>
            <div>
              <label className={labelClass} htmlFor="price">Price</label>
              <input id="price" className={inputClass} value={job.price} onChange={(e) => setJob({ ...job, price: e.target.value })} placeholder="Optional" />
            </div>
            <div>
              <label className={labelClass} htmlFor="location">Location</label>
              <input id="location" className={inputClass} value={job.location} onChange={(e) => setJob({ ...job, location: e.target.value })} placeholder="Optional" />
            </div>
            <div>
              <label className={labelClass} htmlFor="phone">WhatsApp number</label>
              <input id="phone" className={inputClass} value={job.phone} onChange={(e) => setJob({ ...job, phone: e.target.value })} placeholder="Optional" />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-900/60">Brand colour</span>
            {BRAND_SWATCHES.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Brand colour ${color}`}
                aria-pressed={brandColor === color}
                onClick={() => setBrandColor(color)}
                className={`h-9 w-9 rounded-full ring-2 ring-offset-2 ${brandColor === color ? "ring-emerald-600" : "ring-transparent"}`}
                style={{ backgroundColor: color }}
              />
            ))}
            <input
              type="color"
              aria-label="Custom brand colour"
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded-lg border border-emerald-900/15 bg-white"
            />
          </div>
        </details>

        <button
          type="button"
          onClick={handleGenerate}
          className="mt-6 w-full rounded-2xl px-6 py-4 text-lg font-black text-white shadow-lg shadow-emerald-600/25 transition hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-emerald-600/30 sm:w-auto sm:min-w-72"
          style={{ backgroundColor: brandColor }}
        >
          Generate video
        </button>
        <p className="mt-3 text-sm text-emerald-900/60">
          Free forever · No credits · No watermark · Made on your own device
        </p>
      </section>

      {plan && (
        <div className="mt-6 rounded-2xl bg-emerald-950 px-5 py-4 text-emerald-50 shadow-lg">
          <p className="text-base">
            <strong>Inviki understood:</strong> {plan.understood.main}
          </p>
          <p className="mt-1 text-sm text-emerald-100/80">
            {plan.understood.meta} — scenes and clips below are made from this understanding.
            {plan.keywords.length > 0 && <> Matched from your prompt: {plan.keywords.join(" · ")}</>}
          </p>
        </div>
      )}

      {/* Steps 2 + 3 */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="rounded-3xl bg-white p-6 shadow-xl shadow-emerald-900/5 ring-1 ring-emerald-900/5 sm:p-8">
          <h2 className="text-xl font-black text-emerald-950">
            <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm text-white">2</span>
            Check your scenes
          </h2>
          {!plan ? (
            <p className="mt-6 rounded-2xl bg-emerald-50/60 px-5 py-8 text-center text-emerald-900/60">
              Your scenes will appear here after you generate.
            </p>
          ) : (
            <>
              <p className="mt-3 font-bold text-emerald-950">{plan.title}</p>
              <p className="text-sm text-emerald-900/60">
                {scenes.length} scenes · {plan.totalDuration} seconds · {format === "vertical" ? "Vertical" : format === "square" ? "Square" : "Horizontal"} · {RESOLUTIONS[resolution][format].label} · You can edit everything.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {scenes.map((scene, i) => (
                  <article
                    key={`${scene.clipId}-${i}`}
                    className={`overflow-hidden rounded-2xl ring-1 ${i === current ? "ring-2 ring-emerald-600" : "ring-emerald-900/10"}`}
                  >
                    <div className="relative aspect-video bg-emerald-950">
                      <video
                        src={clipVideoSrc(scene.clipId)}
                        poster={clipPosterSrc(scene.clipId)}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onMouseEnter={(e) => void e.currentTarget.play().catch(() => undefined)}
                        onMouseLeave={(e) => e.currentTarget.pause()}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white">
                        Moving video
                      </span>
                      <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white">
                        {scene.duration}s
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-black uppercase tracking-wide text-emerald-600">
                        Scene {i + 1} · {scene.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-emerald-950">{getClip(scene.clipId).title}</p>
                      {scene.note && (
                        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                          {scene.note}
                        </p>
                      )}
                      <label className={`${labelClass} mt-3`} htmlFor={`caption-${i}`}>Caption</label>
                      <input
                        id={`caption-${i}`}
                        className={inputClass}
                        value={scene.on}
                        onChange={(e) => updateScene(i, { on: e.target.value })}
                      />
                      <label className={`${labelClass} mt-3`} htmlFor={`voice-${i}`}>Voice line</label>
                      <textarea
                        id={`voice-${i}`}
                        rows={2}
                        className={inputClass}
                        value={scene.voice}
                        onChange={(e) => updateScene(i, { voice: e.target.value })}
                      />
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => changeClip(i)}
                          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800 ring-1 ring-emerald-900/10 hover:bg-emerald-100"
                        >
                          Change clip
                        </button>
                        <button
                          type="button"
                          onClick={() => playFrom(i, scenes)}
                          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800 ring-1 ring-emerald-900/10 hover:bg-emerald-100"
                        >
                          Preview scene
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-xl shadow-emerald-900/5 ring-1 ring-emerald-900/5 sm:p-8">
          <h2 className="text-xl font-black text-emerald-950">
            <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm text-white">3</span>
            Watch &amp; download
          </h2>
          {!plan || !currentScene ? (
            <p className="mt-6 rounded-2xl bg-emerald-50/60 px-5 py-8 text-center text-emerald-900/60">
              Your video preview will appear here.
            </p>
          ) : (
            <>
              <div
                className={`relative mx-auto mt-5 overflow-hidden rounded-[2rem] bg-emerald-950 shadow-2xl ring-4 ring-emerald-950/90 ${
                  format === "vertical" ? "aspect-[9/16] max-w-70" : format === "square" ? "aspect-square max-w-105" : "aspect-video w-full"
                }`}
              >
                <video
                  key={currentScene.clipId}
                  ref={videoRef}
                  src={clipVideoSrc(currentScene.clipId)}
                  poster={clipPosterSrc(currentScene.clipId)}
                  muted
                  loop
                  playsInline
                  autoPlay={playing}
                  className="h-full w-full object-cover"
                />
                {hasCTA && current === scenes.length - 1 ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-950/85 px-5 text-center text-white">
                    <p className="text-2xl font-black">{job.brand || plan.topic}</p>
                    {job.price && <p className="mt-3 text-lg font-bold">{job.price}</p>}
                    {job.location && <p className="mt-1">{job.location}</p>}
                    {job.phone && (
                      <p className="mt-4 rounded-full px-4 py-2 font-bold text-white" style={{ backgroundColor: brandColor }}>
                        WhatsApp: {job.phone}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="absolute inset-x-3 bottom-4 rounded-2xl bg-emerald-950/75 px-4 py-3 text-center">
                    <p className="font-extrabold leading-snug text-white">{currentScene.on}</p>
                  </div>
                )}
              </div>
              <div className="mt-4 flex gap-1.5" aria-label="Scene progress">
                {scenes.map((scene, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to scene ${i + 1}`}
                    onClick={() => playFrom(i, scenes)}
                    className={`h-2 flex-1 rounded-full ${i <= current ? "bg-emerald-600" : "bg-emerald-100"}`}
                    title={scene.label}
                  />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => (playing ? stopPreview() : playFrom(current, scenes))}
                  className="rounded-xl bg-emerald-600 px-5 py-3 font-black text-white shadow hover:bg-emerald-700"
                >
                  {playing ? "Pause" : "Play preview"}
                </button>
                <label className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 ring-1 ring-emerald-900/10">
                  <input type="checkbox" checked={voiceOn} onChange={(e) => setVoiceOn(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                  Voice preview
                </label>
              </div>
              <p className="mt-2 text-xs text-emerald-900/60">
                Voice plays in preview. The downloaded file has captions + generated music.
              </p>

              <button
                type="button"
                disabled={exporting || stale}
                onClick={() => void handleExport()}
                className="mt-5 w-full rounded-2xl px-6 py-4 text-lg font-black text-white shadow-lg shadow-emerald-600/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                style={{ backgroundColor: brandColor }}
              >
                {exporting ? "Making your file… please wait" : "Download video — free"}
              </button>
              {exporting && (
                <>
                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-emerald-100">
                    <div className="h-full bg-emerald-600 transition-all" style={{ width: `${Math.round(exportProgress * 100)}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => { cancelExportRef.current = true; }}
                    className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700 ring-1 ring-red-200"
                  >
                    Cancel export
                  </button>
                </>
              )}
              {exportStatus && <p className="mt-3 text-sm font-medium text-emerald-900/80">{exportStatus}</p>}
              {exportResult && (
                <>
                <a
                  href={exportResult.url}
                  download={`inviki-video.${exportResult.extension}`}
                  className="mt-3 block rounded-2xl bg-emerald-950 px-5 py-4 text-center font-black text-white hover:bg-emerald-900"
                >
                  Save your video (.{exportResult.extension}, {exportResult.width}×{exportResult.height}, {exportResult.sizeMb} MB)
                </a>
                <p className="mt-2 text-xs font-medium text-emerald-900/60">Made with: {exportResult.engine}</p>
                </>
              )}

              <div className="mt-6">
                <label className={labelClass} htmlFor="social">Post caption &amp; hashtags</label>
                <textarea id="social" rows={6} readOnly value={socialText} className={`${inputClass} bg-emerald-50/40`} />
                <button
                  type="button"
                  onClick={() => void copySocial()}
                  className="mt-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 ring-1 ring-emerald-900/10 hover:bg-emerald-100"
                >
                  Copy caption
                </button>
                {copyStatus && <p className="mt-2 text-sm font-medium text-emerald-800">{copyStatus}</p>}
              </div>

              <div className="mt-6 rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-900/5">
                <p className="font-black text-emerald-950">Save this project</p>
                <p className="mt-1 text-sm text-emerald-900/70">
                  {dbConfigured
                    ? "PostgreSQL is connected. Save the prompt, scenes and settings."
                    : dbMessage || "Checking database…"}
                </p>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  className="mt-3 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-black text-white hover:bg-emerald-700"
                >
                  Save to PostgreSQL
                </button>
                {saveStatus && <p className="mt-2 text-sm font-medium text-emerald-900/80">{saveStatus}</p>}
                {savedProjects.length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm text-emerald-900/80">
                    {savedProjects.slice(0, 5).map((p) => (
                      <li key={p.id} className="truncate">
                        <strong>{p.title}</strong> · {new Date(p.createdAt).toLocaleString()}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      <footer className="mt-10 flex flex-wrap items-center gap-3 text-sm text-emerald-900/60">
        <p>
          <strong className="text-emerald-950">Inviki</strong> — Put your prompt in, get a complete video out.
        </p>
        <p className="ml-auto">Free forever · No credits · No watermark · Your video is made on your own device.</p>
      </footer>
    </div>
  );
}
