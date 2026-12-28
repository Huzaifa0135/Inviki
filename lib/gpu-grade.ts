/**
 * WebGPU colour grade for exported frames.
 *
 * When WebGPU is available (Chrome/Edge, Safari 26+), each composited
 * frame is graded on the GPU with a WGSL shader: gentle saturation and
 * contrast lift, warm highlights and a soft vignette — a professional
 * finishing pass. When WebGPU is unavailable, the same look is
 * approximated with GPU-friendly Canvas 2D filters. The grader never
 * blocks export: any failure disables it and compositing continues.
 */

const WGSL = /* wgsl */ `
struct Params { width: f32, height: f32, time: f32, pad: f32 };
@group(0) @binding(0) var tex: texture_2d<f32>;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var<uniform> params: Params;

struct VSOut { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32> };

@vertex
fn vs(@builtin(vertex_index) i: u32) -> VSOut {
  var p = array<vec2<f32>, 3>(vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  var out: VSOut;
  out.pos = vec4<f32>(p[i], 0.0, 1.0);
  out.uv = vec2<f32>((p[i].x + 1.0) * 0.5, 1.0 - (p[i].y + 1.0) * 0.5);
  return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4<f32> {
  var c = textureSample(tex, samp, in.uv).rgb;
  // contrast (gentle S-curve around mid grey)
  c = clamp((c - 0.5) * 1.08 + 0.5, vec3(0.0), vec3(1.0));
  // saturation lift
  let luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(luma), c, 1.14);
  // warm highlights, cool shadows (subtle split tone)
  c += vec3(0.018, 0.006, -0.012) * smoothstep(0.4, 1.0, luma);
  c += vec3(-0.006, 0.004, 0.010) * (1.0 - smoothstep(0.0, 0.45, luma));
  // vignette
  let d = distance(in.uv, vec2(0.5, 0.5));
  c *= 1.0 - 0.22 * smoothstep(0.45, 0.95, d);
  return vec4<f32>(clamp(c, vec3(0.0), vec3(1.0)), 1.0);
}
`;

type AnyRecord = Record<string, unknown>;

export class GpuGrader {
  private device: AnyRecord | null = null;
  private context: AnyRecord | null = null;
  private pipeline: AnyRecord | null = null;
  private sampler: AnyRecord | null = null;
  private uniform: AnyRecord | null = null;
  readonly canvas: OffscreenCanvas | null;
  active = false;

  private constructor(canvas: OffscreenCanvas | null) {
    this.canvas = canvas;
  }

  static async create(width: number, height: number): Promise<GpuGrader> {
    const grader = new GpuGrader(
      typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(width, height) : null
    );
    try {
      const gpu = (globalThis.navigator as unknown as { gpu?: AnyRecord })?.gpu;
      if (!gpu || !grader.canvas) return grader;
      const adapter = await (gpu.requestAdapter as () => Promise<AnyRecord | null>)();
      if (!adapter) return grader;
      const device = (await (adapter.requestDevice as () => Promise<AnyRecord>)()) as AnyRecord;
      const context = grader.canvas.getContext("webgpu") as unknown as AnyRecord | null;
      if (!context) return grader;
      const format = (gpu.getPreferredCanvasFormat as () => string)();
      (context.configure as (cfg: AnyRecord) => void)({ device, format, alphaMode: "opaque" });
      const module = (device.createShaderModule as (d: AnyRecord) => AnyRecord)({ code: WGSL });
      const pipeline = (device.createRenderPipeline as (d: AnyRecord) => AnyRecord)({
        layout: "auto",
        vertex: { module, entryPoint: "vs" },
        fragment: { module, entryPoint: "fs", targets: [{ format }] },
        primitive: { topology: "triangle-list" },
      });
      grader.device = device;
      grader.context = context;
      grader.pipeline = pipeline;
      grader.sampler = (device.createSampler as (d: AnyRecord) => AnyRecord)({
        magFilter: "linear",
        minFilter: "linear",
      });
      grader.uniform = (device.createBuffer as (d: AnyRecord) => AnyRecord)({
        size: 16,
        usage: 0x40 | 0x08, // UNIFORM | COPY_DST
      });
      grader.active = true;
    } catch {
      grader.active = false;
    }
    return grader;
  }

  /**
   * Grade `source` onto `destCtx`. Returns true when the WebGPU path ran;
   * false means the caller should draw with canvas filters instead.
   */
  grade(source: OffscreenCanvas, destCtx: OffscreenCanvasRenderingContext2D, time: number): boolean {
    if (!this.active || !this.device || !this.context || !this.pipeline || !this.canvas) return false;
    try {
      const device = this.device;
      const queue = device.queue as AnyRecord;
      const texture = (device.createTexture as (d: AnyRecord) => AnyRecord)({
        size: [source.width, source.height],
        format: "rgba8unorm",
        usage: 0x04 | 0x02 | 0x10, // TEXTURE_BINDING | COPY_DST | RENDER_ATTACHMENT
      });
      (queue.copyExternalImageToTexture as (src: AnyRecord, dst: AnyRecord, size: number[]) => void)(
        { source },
        { texture },
        [source.width, source.height]
      );
      const params = new Float32Array([source.width, source.height, time, 0]);
      (queue.writeBuffer as (buf: AnyRecord, off: number, data: Float32Array) => void)(
        this.uniform as AnyRecord,
        0,
        params
      );
      const bindGroup = (device.createBindGroup as (d: AnyRecord) => AnyRecord)({
        layout: (this.pipeline.getBindGroupLayout as (i: number) => AnyRecord)(0),
        entries: [
          { binding: 0, resource: (texture.createView as () => AnyRecord)() },
          { binding: 1, resource: this.sampler },
          { binding: 2, resource: { buffer: this.uniform } },
        ],
      });
      const encoder = (device.createCommandEncoder as () => AnyRecord)();
      const view = ((this.context.getCurrentTexture as () => AnyRecord)().createView as () => AnyRecord)();
      const pass = (encoder.beginRenderPass as (d: AnyRecord) => AnyRecord)({
        colorAttachments: [
          { view, clearValue: { r: 0, g: 0, b: 0, a: 1 }, loadOp: "clear", storeOp: "store" },
        ],
      });
      (pass.setPipeline as (p: AnyRecord) => void)(this.pipeline);
      (pass.setBindGroup as (i: number, g: AnyRecord) => void)(0, bindGroup);
      (pass.draw as (n: number) => void)(3);
      (pass.end as () => void)();
      (queue.submit as (cmds: AnyRecord[]) => void)([
        (encoder.finish as () => AnyRecord)(),
      ]);
      destCtx.drawImage(this.canvas, 0, 0);
      (texture.destroy as () => void)();
      return true;
    } catch {
      this.active = false;
      return false;
    }
  }
}

/** Canvas-filter approximation of the same grade (GPU-accelerated in browsers). */
export const GRADE_FILTER = "saturate(1.14) contrast(1.08) brightness(1.01)";
