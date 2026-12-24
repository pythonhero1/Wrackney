"use client";
// The island. Each view is a picture rendered in Blender, with the height and distance of every point in it.
// From those the browser rebuilds a 3D surface, flies between views, and adds a live sea, sky and light.
import { now } from "@/lib/clock";
import { scene, type Point } from "@/lib/scene";
import { QUAD_VS, SEA_FS, SOLID_FS, SOLID_VS, SURFACE_FS, SURFACE_VS } from "@/lib/shaders";
import { daylight, golden, seaAt } from "@/lib/tide";
import { viewOf, type ViewId } from "@/lib/views";

type V3 = [number, number, number];
type Pose = { c: V3; to: V3; f: number; w: [number, number]; t: [number, number]; zoom: number; tz: number };
type Loaded = { tex: WebGLTexture; vao: WebGLVertexArrayObject; size: number; used: number; torn: WebGLBuffer; n: number };
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
const GRID = 201;
export const LAMP: V3 = [2.2, 1.35, 4.3];
const BOAT: V3 = [-0.6, -6.7, 0.5];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const mix2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smooth = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
const poseOf = (id: ViewId): Pose => { const v = viewOf(id); return { c: v.cam.loc as V3, to: v.cam.to as V3, f: v.cam.lens / 18, w: v.w, t: v.t, zoom: v.zoom, tz: v.tz }; };
const between = (a: Pose, b: Pose, k: number, lift: number): Pose => {
  const c = mix3(a.c, b.c, k);
  c[2] += Math.sin(Math.PI * k) * lift;
  return { c, to: mix3(a.to, b.to, k), f: Math.exp(mix(Math.log(a.f), Math.log(b.f), k)), w: mix2(a.w, b.w, k), t: mix2(a.t, b.t, k), zoom: mix(a.zoom, b.zoom, k), tz: mix(a.tz, b.tz, k) };
};
const basis = (p: Pose) => { const f = unit([p.to[0] - p.c[0], p.to[1] - p.c[1], p.to[2] - p.c[2]]), x = unit(cross(f, [0, 0, 1])); return { x, y: cross(x, f), z: [-f[0], -f[1], -f[2]] as V3 }; };

export class World {
  private g: WebGL2RenderingContext;
  private surface: Prog; private solid: Prog; private sea: Prog;
  private fbo: WebGLFramebuffer; private a: WebGLTexture; private h: WebGLTexture; private depth: WebGLRenderbuffer;
  private views = new Map<string, Loaded>(); private loading = new Map<string, Promise<void>>();
  private index: WebGLBuffer; private boat: { vao: WebGLVertexArrayObject; n: number }; private gull: { vao: WebGLVertexArrayObject; n: number };
  private pose = poseOf("hero"); private mesh = "hero";
  private flight: { from: Pose; mesh: string; to: ViewId; k: number; secs: number } | null = null;
  private at: ViewId | null = null; private railAt = 0;
  private time = 20; private level = 0; private quality = 1; private raf = 0; private last = 0; private slow = 0; private stuck = 0; private rest = 0; private probe = 0; private shown = ""; private count = 0;
  private px = 0; private py = 0; private gx = 0; private gy = 0;
  private still = matchMedia("(prefers-reduced-motion: reduce)");
  private dir: string; private keep: number; private dead = false; private off = new AbortController();
  /** Add ?full to an address to keep full detail, for taking pictures on a machine without a graphics chip. */
  private full = new URLSearchParams(location.search).has("full");
  onReady?: () => void;

  constructor(private canvas: HTMLCanvasElement) {
    const g = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!g) throw new Error("WebGL 2 is not available");
    this.g = g;
    const small = Math.min(screen.width, screen.height) < 700 || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    this.dir = small ? "/island/s/" : "/island/";
    this.keep = small ? 5 : 6;
    this.surface = this.program(SURFACE_VS, SURFACE_FS); this.solid = this.program(SOLID_VS, SOLID_FS); this.sea = this.program(QUAD_VS, SEA_FS);
    this.index = g.createBuffer()!;
    const ix = new Uint32Array((GRID - 1) ** 2 * 6);
    for (let y = 0, i = 0; y < GRID - 1; y++) for (let x = 0; x < GRID - 1; x++) { const a = y * GRID + x; ix.set([a, a + GRID, a + 1, a + 1, a + GRID, a + GRID + 1], i); i += 6; }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.index); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    this.fbo = g.createFramebuffer()!; this.a = this.target(); this.h = this.target(); this.depth = g.createRenderbuffer()!;
    this.boat = this.model(boatModel()); this.gull = this.model(gullModel());
    const { signal } = this.off;
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { this.gx = (e.clientX / innerWidth) * 2 - 1; this.gy = (e.clientY / innerHeight) * 2 - 1; } }, { passive: true, signal });
    document.addEventListener("visibilitychange", () => this.wake(), { signal });
    canvas.addEventListener("webglcontextlost", () => this.stop(), { signal });
    const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas); signal.addEventListener("abort", () => ro.disconnect());
    this.level = seaAt(now.day, now.minute);
    this.resize(); this.wake();
  }
  private program(vs: string, fs: string): Prog {
    const g = this.g, p = g.createProgram()!;
    for (const [k, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as const) { const s = g.createShader(k)!; g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) ?? "shader"); g.attachShader(p, s); }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? "link");
    const u: Prog["u"] = {};
    for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i)!.name; u[n] = g.getUniformLocation(p, n); }
    return { p, u };
  }
  private target() { const g = this.g, t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); this.clampTex(); return t; }
  private clampTex() { const g = this.g; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
  private model(d: number[]) {
    const g = this.g, vao = g.createVertexArray()!; g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW);
    for (const i of [0, 1, 2]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 36, i * 12); }
    g.bindVertexArray(null); return { vao, n: d.length / 9 };
  }

  private load(src: string) {
    const have = this.loading.get(src);
    if (have) return have;
    const g = this.g, url = this.dir + src;
    const img = async (u: string) => { const r = await fetch(u, { signal: this.off.signal }); if (!r.ok) throw new Error(u); const b = await r.blob(); try { return await createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" }); } catch { return createImageBitmap(b); } };
    const job = Promise.all([img(`${url}-day.webp`), img(`${url}-night.webp`), img(`${url}-h.webp`), fetch(`/island/${src}.bin`, { signal: this.off.signal }).then((r) => r.arrayBuffer())]).then(([d, n, h, bin]) => {
      if (this.dead) return;
      const size = d.width, tex = g.createTexture()!;
      // Day, night and heights share one texture, so a graphics chip cannot mix them up.
      g.bindTexture(g.TEXTURE_2D, tex); this.clampTex(); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, size * 2, size * 1.5, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, d); g.texSubImage2D(g.TEXTURE_2D, 0, size, 0, g.RGBA, g.UNSIGNED_BYTE, n); g.texSubImage2D(g.TEXTURE_2D, 0, 0, size, g.RGBA, g.UNSIGNED_BYTE, h);
      d.close(); n.close(); h.close();
      const vao = g.createVertexArray()!; g.bindVertexArray(vao);
      const dist = flatten(new Uint16Array(bin)), torn = tear(dist, poseOf(src as ViewId), src !== "hero"), edge = new Uint8Array(GRID * GRID), far = Math.round((Math.log(70 / 0.5) / 6.6846) * 65535);
      for (let y = 1; y < GRID - 1; y++) for (let x = 1; x < GRID - 1; x++) { const i = y * GRID + x; let m = 0; for (const j of [i - 1, i + 1, i - GRID, i + GRID]) if (dist[i] < far || dist[j] < far) m = Math.max(m, Math.abs(dist[i] - dist[j])); edge[i] = Math.min(255, (m / 65535) * 6.6846 * 255); }
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, dist, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 1, g.UNSIGNED_SHORT, true, 0, 0);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, edge, g.STATIC_DRAW); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 1, g.UNSIGNED_BYTE, true, 0, 0);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.index); g.bindVertexArray(null);
      const tb = g.createBuffer()!; g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, tb); g.bufferData(g.ELEMENT_ARRAY_BUFFER, torn, g.STATIC_DRAW);
      this.views.set(src, { tex, vao, size, used: performance.now(), torn: tb, n: torn.length });
      this.wake();
    }).catch(() => { this.loading.delete(src); });
    this.loading.set(src, job);
    return job;
  }
  /** Fetch a view early, for example when a link to it is hovered. */
  warm(id: ViewId) { void this.load(viewOf(id).src); }
  private tidy(needed: string[]) {
    if (this.views.size <= this.keep) return;
    const old = [...this.views].filter(([k]) => !needed.includes(k)).sort((a, b) => a[1].used - b[1].used)[0];
    if (!old) return;
    this.g.deleteTexture(old[1].tex); this.g.deleteVertexArray(old[1].vao); this.g.deleteBuffer(old[1].torn); this.views.delete(old[0]); this.loading.delete(old[0]);
  }

  private resize() {
    const g = this.g, c = this.canvas, r = Math.min(devicePixelRatio || 1, 1.5) * this.quality, w = Math.max(2, Math.round(c.clientWidth * r)), h = Math.max(2, Math.round(c.clientHeight * r));
    if (c.width === w && c.height === h && this.count) return;
    c.width = w; c.height = h; this.count = 1;
    for (const t of [this.a, this.h]) { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); }
    g.bindRenderbuffer(g.RENDERBUFFER, this.depth); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.a, 0); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, this.h, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, this.depth);
    g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
    this.wake();
  }

  wake() { if (!this.raf && !this.dead && !document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  private stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  destroy() { this.dead = true; this.stop(); this.off.abort(); this.g.getExtension("WEBGL_lose_context")?.loseContext(); }

  private frame = (t: number) => {
    this.raf = 0;
    if (this.dead || document.hidden) return;
    const gap = t - this.last, dt = Math.min(this.rest ? 0.4 : 0.05, gap / 1000), calm = this.still.matches;
    this.last = t;
    if (!scene.covered) {
      if (!calm) this.time += dt;
      const sea = seaAt(now.day, now.minute);
      this.level = calm ? sea : this.level + (sea - this.level) * (1 - Math.exp(-dt * 3));
      this.move(dt, calm);
      // With reduced motion the picture only changes when something is asked of it.
      const key = calm ? [now.minute, this.pose.c, this.pair.a, this.pair.b, this.pair.k, this.canvas.width, this.canvas.height, scene.debug, scene.pins.size, this.views.size, this.at].join() : "";
      if (!calm || key !== this.shown) { this.shown = key; this.draw(); if (this.probe < 3 && this.at && !this.full) this.measure(); }
      // Lower the resolution on devices that cannot keep up.
      // Without a real graphics chip, drop detail at once, then draw less often so the page itself stays quick.
      if (this.full) this.slow = 0;
      else if (gap - this.rest > 90) { if (++this.stuck >= 4) { this.stuck = 0; if (this.quality > 0.36) { this.quality = Math.max(0.35, this.quality * 0.6); this.resize(); } else this.rest = Math.min(600, this.rest + 200); } } else this.stuck = 0;
      if (gap > 26 && !this.full) this.slow++;
      if (++this.count % 45 === 0) { if (this.slow > 24 && this.quality > 0.45) { this.quality *= 0.8; this.resize(); } this.slow = 0; }
    }
    if (this.rest) { this.raf = -1; setTimeout(() => { if (this.raf === -1) this.raf = requestAnimationFrame(this.frame); }, this.rest); }
    else this.raf = requestAnimationFrame(this.frame);
  };

  /** Times three real frames at the start and picks a level of detail this device can manage. */
  private measure() {
    const g = this.g, t = performance.now();
    this.shown = "";
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
    const ms = performance.now() - t;
    if (++this.probe < 3) return;
    if (ms > 120) { this.quality = 0.35; this.rest = 300; } else if (ms > 45) this.quality = 0.5;
    this.resize();
  }

  private pair: { a: string; b: string | null; k: number; go: number } = { a: "hero", b: null, k: 0, go: 0 };
  private move(dt: number, calm: boolean) {
    const want = scene.rail ? scene.rail.path[0] : scene.view;
    // Set off for a new view as soon as its picture is here.
    if ((this.flight?.to ?? this.at) !== want) {
      const src = viewOf(want).src;
      void this.load(src);
      if (this.views.has(src)) {
        if (this.at === null && !this.flight) { this.at = want; this.pose = poseOf(want); this.mesh = src; this.railAt = scene.rail?.at ?? 0; this.onReady?.(); }
        else {
          const to = poseOf(want), d = Math.hypot(to.c[0] - this.pose.c[0], to.c[1] - this.pose.c[1], to.c[2] - this.pose.c[2]);
          this.flight = { from: this.pose, mesh: this.mesh, to: want, k: 0, secs: calm ? 0.01 : Math.min(2.8, 1.3 + d * 0.07) }; this.at = null; this.railAt = 0;
        }
        scene.arrived = null;
      }
    }
    if (this.flight) {
      const f = this.flight; f.k = Math.min(1, f.k + dt / f.secs);
      const to = poseOf(f.to), k = smooth(f.k), d = Math.hypot(to.c[0] - f.from.c[0], to.c[1] - f.from.c[1]), src = viewOf(f.to).src;
      this.pose = between(f.from, to, k, Math.min(3.5, d * 0.13));
      this.pair = { a: f.mesh, b: f.mesh === src ? null : src, k: Math.min(1, Math.max(0, (k - 0.18) / 0.5)), go: k };
      this.mesh = k > 0.45 ? src : f.mesh;
      if (f.k >= 1) { this.flight = null; this.at = f.to; this.mesh = src; }
    } else if (this.at && scene.rail) {
      const { path, at } = scene.rail;
      this.railAt = calm ? Math.round(at) : this.railAt + (at - this.railAt) * (1 - Math.exp(-dt * 5));
      if (Math.abs(this.railAt - at) < 0.0005) this.railAt = at;
      let i = Math.min(path.length - 2, Math.floor(this.railAt)), k = this.railAt - i;
      for (const j of [i, i + 1, i + 2]) if (path[j]) void this.load(viewOf(path[j]).src);
      while (i > 0 && !this.views.has(viewOf(path[i]).src)) { i--; k = 1; }
      if (!this.views.has(viewOf(path[i + 1]).src)) k = Math.min(k, 0.12);
      const e = smooth(k) * 0.55 + k * 0.45;
      this.pose = between(poseOf(path[i]), poseOf(path[i + 1]), e, 0);
      const a = viewOf(path[i]).src, b = viewOf(path[i + 1]).src;
      this.pair = { a, b: k > 0.001 ? b : null, k: Math.min(1, Math.max(0, (e - 0.3) / 0.45)), go: e }; this.mesh = e > 0.5 ? b : a;
      if (Math.abs(this.railAt - Math.round(this.railAt)) < 0.02) scene.arrived = path[Math.round(this.railAt)];
    } else if (this.at) { this.pose = poseOf(this.at); this.pair = { a: viewOf(this.at).src, b: null, k: 0, go: 0 }; scene.arrived = this.at; if (!this.loading.has("hero")) void this.load("hero"); }
    const s = 1 - Math.exp(-dt * 2.5);
    this.px += (this.gx - this.px) * s; this.py += (this.gy - this.py) * s;
  }

  private camera() {
    const p = this.pose, c = this.canvas, ratio = c.width / c.height, tall = Math.min(1, Math.max(0, (1.25 - ratio) / 0.5));
    const b0 = basis(p), dist = Math.hypot(p.to[0] - p.c[0], p.to[1] - p.c[1], p.to[2] - p.c[2]);
    // Lean a little with the mouse, which gives the scene depth even at rest.
    const lean = this.still.matches ? 0 : Math.min(0.3, dist * 0.011), cc: V3 = [0, 1, 2].map((i) => p.c[i] + b0.x[i] * this.px * lean - b0.y[i] * this.py * lean * 0.5) as V3;
    const z = mix(p.zoom, p.tz, tall), b = basis({ ...p, c: cc }), fit: [number, number] = ratio > 1 ? [1 / z, 1 / ratio / z] : [ratio / z, 1 / z], f = mix2(p.w, p.t, tall);
    return { c: cc, ...b, f: p.f, fit, off: [(f[0] - 0.5) * (1 - fit[0]), (f[1] - 0.5) * (1 - fit[1])] as [number, number] };
  }
  private setCam(q: Prog, k: ReturnType<World["camera"]>) { const g = this.g; g.uniform3fv(q.u.Cc, k.c); g.uniform3fv(q.u.Xc, k.x); g.uniform3fv(q.u.Yc, k.y); g.uniform3fv(q.u.Zc, k.z); g.uniform2f(q.u.Fc, k.f, k.f); g.uniform2fv(q.u.fit, k.fit); g.uniform2fv(q.u.off, k.off); }

  private draw() {
    const A = this.views.get(this.pair.a), B = this.pair.b ? this.views.get(this.pair.b) : undefined;
    if (!A) return;
    const g = this.g, cam = this.camera(), { width: W, height: H } = this.canvas, day = daylight(now.minute), gold = golden(now.minute), stampNow = performance.now();
    g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.viewport(0, 0, W, H); g.depthMask(true); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
    g.clearBufferfv(g.COLOR, 0, [0.05, 0.2, 0.25, 1]); g.clearBufferfv(g.COLOR, 1, [0, 0, 1, 1]); g.clearBufferfv(g.DEPTH, 0, [1]);
    const q = this.surface; g.useProgram(q.p); this.setCam(q, cam); g.uniform1i(q.u.N, GRID); g.uniform1i(q.u.T, 0); g.uniform1f(q.u.night, 1 - day); g.activeTexture(g.TEXTURE0);
    const put = (v: Loaded, id: string, k: number, fly = false) => {
      const p = poseOf(id as ViewId), b = basis(p); v.used = stampNow;
      g.uniform3fv(q.u.C, p.c); g.uniform3fv(q.u.X, b.x); g.uniform3fv(q.u.Y, b.y); g.uniform3fv(q.u.Z, b.z); g.uniform2f(q.u.F, p.f, p.f); g.uniform1f(q.u.mixin, k); g.uniform1f(q.u.size, v.size);
      g.bindTexture(g.TEXTURE_2D, v.tex); g.uniform1f(q.u.fly, fly ? 1 : 0); g.bindVertexArray(v.vao); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, fly ? v.torn : this.index); g.drawElements(g.TRIANGLES, fly ? v.n : (GRID - 1) ** 2 * 6, g.UNSIGNED_INT, 0);
    };
    // In flight the whole-island view lies underneath, so nothing is missing past the edge of a close-up.
    const base = B ? this.views.get("hero") : undefined, away = this.pair.go, under = base && base !== A ? 1 : 0;
    if (under) put(base!, "hero", 1, true);
    g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE);
    if (!B || this.pair.k < 1) { if (under) g.clearBufferfv(g.DEPTH, 0, [1]); put(A, this.pair.a, 1, !!B && away > 0.02); }
    if (B && this.pair.k > 0) { g.clearBufferfv(g.DEPTH, 0, [1]); put(B, this.pair.b!, this.pair.k, away < 0.98); }
    g.disable(g.BLEND);
    this.tidy(["hero", this.pair.a, this.pair.b ?? "", viewOf(scene.view).src]);
    // The boat rests on the sand and floats when the water reaches it.
    const T = this.time, fl = Math.min(1, Math.max(0, (this.level - 0.05 - BOAT[2]) / 0.08)), bz = Math.max(BOAT[2], this.level - 0.05) + fl * 0.012 * Math.sin(T * 1.3);
    const s = this.solid; g.useProgram(s.p); this.setCam(s, cam); g.uniform1f(s.u.night, 1 - day); g.uniform1f(s.u.gold, gold); g.uniform1f(s.u.flap, 0);
    g.uniformMatrix4fv(s.u.M, false, turn(0.5 + fl * 0.05 * Math.sin(T * 0.31), (1 - fl) * 0.09 + fl * 0.035 * Math.sin(T * 0.9), 1.4, [BOAT[0], BOAT[1], bz]));
    g.bindVertexArray(this.boat.vao); g.drawArrays(g.TRIANGLES, 0, this.boat.n);
    if (day > 0.4) { g.bindVertexArray(this.gull.vao); for (let i = 0; i < 7; i++) { const r = 3.2 + i * 0.95, a = T * (0.62 / Math.sqrt(r)) * (i % 2 ? 1 : 0.86) + i * 1.9, x = 1.6 + Math.cos(a) * r, y = Math.sin(a) * r * 0.8 - 0.6; g.uniform1f(s.u.flap, Math.sin(T * 5 + i * 2) * (Math.sin(T * 0.5 + i) > 0 ? 0.55 : 0.12) + 0.15); g.uniformMatrix4fv(s.u.M, false, turn(a + Math.PI / 2, 0.3, 0.16, [x, y, 4.6 + (i % 3) * 0.7 + Math.sin(T * 0.3 + i) * 0.3])); g.drawArrays(g.TRIANGLES, 0, this.gull.n); } }
    g.bindVertexArray(null); g.disable(g.DEPTH_TEST);
    // Sea and sky.
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); const w = this.sea; g.useProgram(w.p); this.setCam(w, cam);
    g.uniform1i(w.u.A, 0); g.uniform1i(w.u.H, 1); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.a); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.h); g.activeTexture(g.TEXTURE0);
    g.uniform2f(w.u.res, W, H); g.uniform1f(w.u.h, this.level); g.uniform1f(w.u.t, T); g.uniform1f(w.u.day, day); g.uniform1f(w.u.gold, gold); g.uniform1f(w.u.debug, scene.debug); g.uniform3fv(w.u.lamp, LAMP); g.uniform4f(w.u.boat, BOAT[0], BOAT[1], bz, fl);
    g.drawArrays(g.TRIANGLES, 0, 3);
    this.pinLabels(cam);
  }

  private pinLabels(k: ReturnType<World["camera"]>) {
    if (!scene.pins.size) return;
    const W = this.canvas.clientWidth, H = this.canvas.clientHeight, settled = !this.flight;
    for (const [el, p] of scene.pins) {
      const q: Point = [p[0] - k.c[0], p[1] - k.c[1], p[2] - k.c[2]], dot = (v: V3) => q[0] * v[0] + q[1] * v[1] + q[2] * v[2], w = -dot(k.z);
      const x = (((k.f * dot(k.x)) / w - 2 * k.off[0]) / k.fit[0] + 1) / 2, y = (1 - ((k.f * dot(k.y)) / w + 2 * k.off[1]) / k.fit[1]) / 2;
      el.style.transform = `translate(${(x * W).toFixed(1)}px, ${(y * H).toFixed(1)}px)`;
      el.dataset.on = String(settled && w > 0 && x > 0.02 && x < 0.98 && y > 0.05 && y < 0.98);
    }
  }
}

/** Lays thin things such as posts flat on what is behind them, so they don't smear when the camera moves. */
function flatten(d: Uint16Array) {
  const out = d.slice(), w: number[] = [];
  for (let y = 1; y < GRID - 1; y++) for (let x = 1; x < GRID - 1; x++) {
    w.length = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) w.push(d[(y + j) * GRID + x + i]);
    w.sort((a, b) => a - b);
    out[y * GRID + x] = Math.max(d[y * GRID + x], w[5]);
  }
  return out;
}
/** The triangles to keep in flight. Any that stretch from the island to open sea or sky are left out.
    Close views also lose every other big jump, because the whole-island view shows through underneath. */
function tear(d: Uint16Array, p: Pose, all: boolean) {
  const b = basis(p), low = new Uint8Array(GRID * GRID), keep: number[] = [];
  for (let y = 0, i = 0; y < GRID; y++) for (let x = 0; x < GRID; x++, i++) {
    const u = ((x / (GRID - 1)) * 2 - 1) / p.f, v = (1 - (y / (GRID - 1)) * 2) / p.f, r = unit([b.x[0] * u + b.y[0] * v - b.z[0], b.x[1] * u + b.y[1] * v - b.z[1], b.x[2] * u + b.y[2] * v - b.z[2]]), m = 0.5 * Math.exp((d[i] / 65535) * 6.6846);
    low[i] = m > 70 || p.c[2] + r[2] * m < -0.3 ? 1 : 0;
  }
  const bad = (i: number, j: number) => { const f = d[i] > d[j] ? i : j, gap = Math.abs(d[i] - d[j]); return (all && gap > 1700) || (low[f] === 1 && low[f === i ? j : i] === 0 && gap > 500); };
  for (let y = 0; y < GRID - 1; y++) for (let x = 0; x < GRID - 1; x++) {
    const a = y * GRID + x, c = a + GRID;
    if (!(bad(a, c) || bad(c, a + 1) || bad(a, a + 1))) keep.push(a, c, a + 1);
    if (!(bad(a + 1, c) || bad(c, c + 1) || bad(a + 1, c + 1))) keep.push(a + 1, c, c + 1);
  }
  return new Uint32Array(keep);
}
function turn(yaw: number, roll: number, s: number, at: V3) {
  const c = Math.cos(yaw), q = Math.sin(yaw), a = Math.cos(roll), b = Math.sin(roll);
  return new Float32Array([c * s, q * s, 0, 0, -q * a * s, c * a * s, b * s, 0, q * b * s, -c * b * s, a * s, 0, at[0], at[1], at[2], 1]);
}
type Tri = [V3, V3, V3];
const shade = (t: Tri[], c: V3) => t.flatMap(([a, b, d]) => { const n = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])); return [a, b, d].flatMap((p) => [...p, ...c, ...n]); });
function boatModel() {
  const prof: [number, number][] = [[-1, 1], [-0.86, 0.45], [-0.55, 0.1], [0, 0], [0.55, 0.1], [0.86, 0.45], [1, 1]], n = 17, out: number[] = [];
  const at = (i: number, k: number, inn: number): V3 => { const t = i / (n - 1), w = Math.max(0.004, 0.21 * (1 - Math.max(0, (t - 0.35) / 0.65) ** 2.2) * (0.82 + 0.18 * Math.min(1, t / 0.35))), h = 0.17 + 0.09 * t * t, [a, b] = prof[k]; return [t * 0.95 - 0.45, a * w * (1 - 0.09 * inn), b * h + (inn && b < 0.99 ? 0.02 : 0)]; };
  for (const inn of [0, 1]) {
    const tr: Tri[] = [];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) { const a = at(i, k, inn), b = at(i, k + 1, inn), c = at(i + 1, k + 1, inn), d = at(i + 1, k, inn); tr.push([a, b, c], [a, c, d]); }
    for (let k = 1; k < 6; k++) tr.push([at(0, 0, inn), at(0, k, inn), at(0, k + 1, inn)]);
    out.push(...shade(tr, inn ? [0.95, 0.7, 0.13] : [0.97, 0.95, 0.9]));
  }
  const rim: Tri[] = [];
  for (let i = 0; i < n - 1; i++) for (const k of [0, 6]) { const a = at(i, k, 0), b = at(i, k, 1), c = at(i + 1, k, 1), d = at(i + 1, k, 0); rim.push([a, b, c], [a, c, d]); }
  out.push(...shade(rim, [1, 1, 0.97]));
  for (const x of [-0.27, 0.12]) { const a: V3 = [x, -0.185, 0.135], b: V3 = [x + 0.09, -0.185, 0.135], c: V3 = [x + 0.09, 0.185, 0.135], d: V3 = [x, 0.185, 0.135]; out.push(...shade([[a, b, c], [a, c, d]], [0.6, 0.43, 0.26])); }
  return out;
}
function gullModel() {
  const out: number[] = [];
  for (const s of [1, -1]) out.push(...shade([[[0.16, 0, 0], [-0.1, 0, 0], [-0.02, s * 0.5, 0.02]], [[0.1, s * 0.25, 0.01], [-0.02, s * 0.5, 0.02], [-0.14, s * 1.05, 0]]], [1, 1, 0.99]));
  out.push(...shade([[[0.34, 0, 0.02], [-0.1, 0.06, 0], [-0.1, -0.06, 0]], [[-0.1, 0.05, 0], [-0.36, 0.09, 0], [-0.36, -0.09, 0]]], [0.93, 0.94, 0.95]));
  return out;
}
