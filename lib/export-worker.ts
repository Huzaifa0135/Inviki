/**
 * Inviki fast export worker.
 *
 * Runs entirely off the main thread:
 *  - Mediabunny (WebCodecs VideoDecoder) decodes the real clips
 *    frame-accurately, faster than real time where the device allows.
 *  - OffscreenCanvas composites cover-fit frames, crossfades, captions
 *    and the end-screen CTA at the selected resolution.
 *  - WebGPU colour grade (WGSL) when available, canvas-filter fallback.
 *  - Mediabunny CanvasSource (WebCodecs VideoEncoder, H.264) +
 *    AudioSampleSource (AAC) mux a true MP4 with fast-start.
 *  - Clips are read through the OPFS cache.
 *
 * If anything here is unsupported, the main thread falls back to the
 * MediaRecorder exporter and tells the user honestly.
 */
import {
  ALL_FORMATS,
  AudioSample,
  AudioSampleSource,
  BlobSource,
  BufferTarget,
  CanvasSink,
  CanvasSource,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
  canEncodeAudio,
  canEncodeVideo,
} from "mediabunny";
import { fetchClipCached } from "@/lib/opfs-cache";
import { GpuGrader, GRADE_FILTER } from "@/lib/gpu-grade";

export interface WorkerScene {
  clipUrl: string;
  caption: string;
  duration: number;
}
export interface WorkerJob {
  brand: string;
  price: string;
  location: string;
  phone: string;
}
export interface WorkerRequest {
  type: "export";
  scenes: WorkerScene[];
  width: number;
  height: number;
  fps: number;
  videoBitrate: number;
  captionStyle: string;
  brandColor: string;
  job: WorkerJob;
  topic: string;
  mood: string | null;
}

const FADE = 0.45;
let cancelled = false;

self.onmessage = (event: MessageEvent) => {
  const data = event.data as WorkerRequest | { type: "cancel" };
  if (data.type === "cancel") {
    cancelled = true;
    return;
  }
  if (data.type === "export") {
    cancelled = false;
    run(data).catch((error: unknown) => {
      post({ type: "error", message: error instanceof Error ? error.message : String(error) });
    });
  }
};

function post(message: Record<string, unknown>, transfer?: Transferable[]) {
  (self as unknown as Worker).postMessage(message, transfer ?? []);
}

function progress(fraction: number, status: string) {
  post({ type: "progress", fraction, status });
}

type Ctx = OffscreenCanvasRenderingContext2D;

function wrapText(ctx: Ctx, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawCaption(ctx: Ctx, text: string, W: number, H: number, style: string, brandColor: string) {
  if (!text || style === "none") return;
  const fontSize = Math.round(Math.min(W, H) * 0.052);
  ctx.font = `800 ${fontSize}px Manrope, Arial, sans-serif`;
  ctx.textAlign = "center";
  const lines = wrapText(ctx, text, W * 0.86).slice(0, 3);
  const lineHeight = fontSize * 1.25;
  const blockH = lines.length * lineHeight + fontSize * 0.9;
  const y = H - blockH - H * 0.06;
  ctx.fillStyle = style === "brand" ? brandColor : "rgba(6,24,17,0.72)";
  const bw = W * 0.92;
  ctx.beginPath();
  ctx.roundRect((W - bw) / 2, y, bw, blockH, Math.round(fontSize * 0.6));
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, y + fontSize * 0.55 + fontSize + i * lineHeight - fontSize * 0.2);
  });
}

function drawEndScreen(ctx: Ctx, W: number, H: number, job: WorkerJob, topic: string, brandColor: string) {
  const unit = Math.min(W, H);
  ctx.fillStyle = "rgba(6,24,17,0.88)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = brandColor;
  ctx.beginPath();
  ctx.roundRect(W * 0.14, H * 0.3, W * 0.72, Math.max(6, unit * 0.012), 999);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.round(unit * 0.07)}px Manrope, Arial, sans-serif`;
  wrapText(ctx, job.brand || topic, W * 0.84)
    .slice(0, 2)
    .forEach((line, i) => ctx.fillText(line, W / 2, H * 0.42 + i * unit * 0.085));
  ctx.font = `700 ${Math.round(unit * 0.045)}px Manrope, Arial, sans-serif`;
  let y = H * 0.58;
  if (job.price) { ctx.fillText(job.price, W / 2, y); y += H * 0.07; }
  if (job.location) { ctx.fillText(job.location, W / 2, y); y += H * 0.07; }
  if (job.phone) {
    ctx.fillStyle = brandColor;
    const label = `WhatsApp: ${job.phone}`;
    const tw = ctx.measureText(label).width + unit * 0.08;
    ctx.beginPath();
    ctx.roundRect((W - tw) / 2, y - unit * 0.045, tw, unit * 0.085, 999);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, W / 2, y + unit * 0.012);
  }
}

/** Generated mood music as raw PCM (same chords as the realtime exporter). */
function musicPcm(totalSec: number, mood: string | null, sampleRate = 48000): Float32Array {
  const chords: Record<string, number[][]> = {
    celebration: [[261.6, 329.6, 392], [293.7, 370, 440], [329.6, 415.3, 493.9], [392, 493.9, 587.3]],
    romantic: [[220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 293.7, 392]],
    sad: [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 220, 261.6]],
    default: [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 349.2], [196, 246.9, 392]],
  };
  const progression = chords[mood ?? ""] ?? chords.default;
  const frames = Math.ceil(totalSec * sampleRate);
  const pcm = new Float32Array(frames * 2); // interleaved stereo
  const chordSec = 2.5;
  for (let i = 0; i < frames; i++) {
    const t = i / sampleRate;
    const chord = progression[Math.floor(t / chordSec) % progression.length];
    const local = t % chordSec;
    const env = Math.min(1, local / 0.4) * Math.max(0, 1 - local / chordSec);
    let v = 0;
    for (const freq of chord) v += Math.sin(2 * Math.PI * freq * t);
    const sample = (v / chord.length) * env * 0.16;
    pcm[i * 2] = sample;
    pcm[i * 2 + 1] = sample;
  }
  return pcm;
}

interface SceneFrames {
  /** Decoded canvases for the first FADE seconds (for crossfade-in). */
  head: ImageBitmap[];
  input: Input;
  sink: CanvasSink;
  clipDuration: number;
}

async function openScene(url: string, W: number, H: number): Promise<SceneFrames> {
  const { blob } = await fetchClipCached(url);
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(blob) });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error(`No video track in clip ${url}`);
  const sink = new CanvasSink(track, { width: W, height: H, fit: "cover", poolSize: 4 });
  const clipDuration = Math.max(0.1, await input.computeDuration());
  return { head: [], input, sink, clipDuration };
}

async function run(req: WorkerRequest) {
  const { scenes, width: W, height: H, fps } = req;
  const total = scenes.reduce((a, s) => a + s.duration, 0);
  const hasCTA = Boolean(req.job.brand || req.job.price || req.job.location || req.job.phone);
  const startedAt = performance.now();

  if (typeof VideoEncoder === "undefined" || typeof OffscreenCanvas === "undefined") {
    throw new Error("WebCodecs/OffscreenCanvas not supported in this browser.");
  }
  const canVideo = await canEncodeVideo("avc", { width: W, height: H, frameRate: fps });
  if (!canVideo) {
    throw new Error(`This device/browser cannot encode H.264 at ${W}x${H}.`);
  }
  const canAudio = await canEncodeAudio("aac", { numberOfChannels: 2, sampleRate: 48000 }).catch(() => false);

  progress(0.01, "Loading clips (OPFS cache)…");
  const opened: SceneFrames[] = [];
  for (const scene of scenes) {
    if (cancelled) throw new Error("Cancelled.");
    opened.push(await openScene(scene.clipUrl, W, H));
  }

  // Pre-decode crossfade heads so scene changes blend smoothly.
  const fadeFrames = Math.max(1, Math.round(FADE * fps));
  for (let i = 1; i < opened.length; i++) {
    const times = Array.from({ length: fadeFrames }, (_, f) => f / fps);
    for await (const wrapped of opened[i].sink.canvasesAtTimestamps(times)) {
      if (wrapped) opened[i].head.push(await createImageBitmap(wrapped.canvas as OffscreenCanvas));
    }
  }

  const work = new OffscreenCanvas(W, H);
  const workCtx = work.getContext("2d");
  const final = new OffscreenCanvas(W, H);
  const finalCtx = final.getContext("2d");
  if (!workCtx || !finalCtx) throw new Error("OffscreenCanvas 2D context unavailable.");
  const grader = await GpuGrader.create(W, H);

  const target = new BufferTarget();
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target,
  });
  const videoSource = new CanvasSource(final, {
    codec: "avc",
    quality: new Quality({ bitrate: req.videoBitrate }),
    keyFrameInterval: 2,
    hardwareAcceleration: "prefer-hardware",
  });
  output.addVideoTrack(videoSource, { frameRate: fps });
  let audioSource: AudioSampleSource | null = null;
  if (canAudio) {
    audioSource = new AudioSampleSource({ codec: "aac", quality: new Quality({ bitrate: 128_000 }) });
    output.addAudioTrack(audioSource);
  }
  await output.start();

  // Audio first (fast, generated PCM -> AAC via WebCodecs AudioEncoder).
  if (audioSource) {
    const pcm = musicPcm(total, req.mood);
    const chunkFrames = 48000; // 1s chunks
    for (let offset = 0; offset < pcm.length / 2; offset += chunkFrames) {
      if (cancelled) { await output.cancel(); throw new Error("Cancelled."); }
      const slice = pcm.subarray(offset * 2, Math.min(pcm.length, (offset + chunkFrames) * 2));
      const sample = new AudioSample({
        data: slice,
        format: "f32",
        numberOfChannels: 2,
        sampleRate: 48000,
        timestamp: offset / 48000,
      });
      await audioSource.add(sample);
      sample.close();
    }
  }

  const totalFrames = Math.round(total * fps);
  let frameIndex = 0;
  let sceneStart = 0;

  for (let s = 0; s < scenes.length; s++) {
    const scene = scenes[s];
    const openedScene = opened[s];
    const sceneFrames = Math.round(scene.duration * fps);
    // Frame timestamps inside the clip, looping if the scene is longer.
    const times = Array.from({ length: sceneFrames }, (_, f) =>
      Math.min(openedScene.clipDuration - 1 / fps, (f / fps) % openedScene.clipDuration)
    );
    let local = 0;
    for await (const wrapped of openedScene.sink.canvasesAtTimestamps(times)) {
      if (cancelled) { await output.cancel(); throw new Error("Cancelled."); }
      const t = frameIndex / fps;
      const sceneElapsed = local / fps;
      workCtx.fillStyle = "#061811";
      workCtx.fillRect(0, 0, W, H);
      if (wrapped) workCtx.drawImage(wrapped.canvas as OffscreenCanvas, 0, 0, W, H);
      // Crossfade into next scene using its pre-decoded head frames.
      const remaining = scene.duration - sceneElapsed;
      if (remaining < FADE && s + 1 < scenes.length) {
        const headIdx = Math.min(
          opened[s + 1].head.length - 1,
          Math.floor((FADE - remaining) * fps)
        );
        const head = opened[s + 1].head[headIdx];
        if (head) {
          workCtx.save();
          workCtx.globalAlpha = 1 - remaining / FADE;
          workCtx.drawImage(head, 0, 0, W, H);
          workCtx.restore();
        }
      }
      // Colour grade: WebGPU when available, canvas filter otherwise.
      if (!grader.grade(work, finalCtx, t)) {
        finalCtx.save();
        finalCtx.filter = GRADE_FILTER;
        finalCtx.drawImage(work, 0, 0);
        finalCtx.restore();
      }
      const isLast = s === scenes.length - 1;
      if (isLast && hasCTA && sceneElapsed > scene.duration * 0.45) {
        drawEndScreen(finalCtx, W, H, req.job, req.topic, req.brandColor);
      } else {
        drawCaption(finalCtx, scene.caption, W, H, req.captionStyle, req.brandColor);
      }
      await videoSource.add(t, 1 / fps);
      frameIndex += 1;
      local += 1;
      if (frameIndex % 15 === 0 || frameIndex === totalFrames) {
        const pct = Math.round((frameIndex / totalFrames) * 100);
        progress(
          Math.min(0.99, frameIndex / totalFrames),
          `Fast export (WebCodecs${grader.active ? " + WebGPU grade" : ""})… ${pct}%`
        );
      }
    }
    sceneStart += scene.duration;
    void sceneStart;
  }

  await output.finalize();
  opened.forEach((o) => {
    o.head.forEach((b) => b.close());
    o.input.dispose();
  });
  const buffer = target.buffer;
  if (!buffer) throw new Error("MP4 muxing produced no data.");
  const seconds = (performance.now() - startedAt) / 1000;
  post(
    {
      type: "done",
      buffer,
      mime: "video/mp4",
      engine: `WebCodecs H.264${canAudio ? "/AAC" : ""} + Mediabunny MP4${grader.active ? " + WebGPU grade" : " + canvas grade"} (worker, ${seconds.toFixed(1)}s for ${total}s video)`,
      audioIncluded: canAudio,
      gpuGrade: grader.active,
    },
    [buffer]
  );
}
