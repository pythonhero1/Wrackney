// Draws the scene behind the page. The room was rendered once for every light in it; the shaders add those pictures
// back together and fill in what is alive: the sea, the sky, the fish and the lamps.
import data from "@/data/scenes.json";
import { camera, islandCrop, type V3 } from "./camera";
import { CHECK, VERT } from "./common";
import { ROAD } from "./road";
import { changed, eased, frames, HIGH, LOW, mouse, status, want, type SceneId } from "./state";
import { TABLE } from "./table";
import { TRAY } from "./tray";
import { WINDOW } from "./window";

type Shot = { size: number[]; loc: number[]; to: number[]; tx: number; max: number[]; hr?: number[]; G?: number[][]; posts?: number[][]; lan?: number[][] };
type Loaded = { key: string; id: SceneId; shape: "w" | "t"; shot: Shot; tex: WebGLTexture; asp: number; X: V3; Y: V3; Z: V3; put: (q: readonly number[]) => V3; kind: Kind };
type Kind = "window" | "island" | "table" | "road";
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
const FRAG: Record<Kind, string> = { window: WINDOW, island: TRAY, table: TABLE, road: ROAD };
const LAYERS: Record<Kind, string[]> = {
  window: ["band0", "band1", "band2", "band3", "band4", "lampa", "lampb", "candle", "alpha"],
  island: ["l0", "l1", "l2", "l3", "l4", "l5", "l6", "l7", "glow", "h"],
  table: Array.from({ length: 12 }, (_, i) => `l${i}`),
  road: ["sky", "dusk", "posts", "l0", "l1", "l2", "l3", "l4", "l5", "h", "alpha"],
};
const kindOf = (s: SceneId): Kind => (s === "island" || s === "table" || s === "road" ? s : "window");
/** Per room: right edge and sill of the window, bath for the steam, where the moon hangs, what part of the picture phones keep. */
const ROOM: Record<string, { edge: number; sill: number; steam?: number[]; moon: number; keep: number[] }> = {
  home: { edge: 2.62, sill: 0.42, steam: [0.98, -1.62, 0.6], moon: 0.085, keep: [0.5, 0.46] },
  causeway: { edge: 1.65, sill: 0.92, moon: -0.16, keep: [0.5, 0.42] },
  pool: { edge: 2.4, sill: 0.46, steam: [0.15, -1.55, 0.78], moon: 0.33, keep: [0.5, 0.46] },
  loft: { edge: 1.12, sill: 0.8, moon: 0.13, keep: [0.5, 0.36] },
  lamp: { edge: 3, sill: 0.72, moon: 0.05, keep: [0.5, 0.4] },
};
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const smooth = (a: number, b: number, v: number) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };

const WAYS: [size: number, whole: boolean][] = [[1, false], [1, true], [0.6, true], [0.35, true]];
const LOST = "the pictures did not arrive";
/** `lite` counts how often the graphics card has given up, and starts with smaller pictures each time. */
export function start(canvas: HTMLCanvasElement, lite: number, crashed: () => void): () => void {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL 2 is not available");
  const g = gl, calm = matchMedia("(prefers-reduced-motion: reduce)"), full = new URLSearchParams(location.search).has("full");
  const progs: Partial<Record<Kind, Prog>> = {}, sets = new Map<string, Promise<Loaded>>();
  const maxTex = g.getParameter(g.MAX_TEXTURE_SIZE) as number;
  let dead = false, raf = 0, timer = 0, now: Loaded | null = null, asked = "", fade = 0, clock = 8, last = performance.now(), prev: number = LOW, vel = 0, scale = 0.35, rest = 0, probe = 0, slow = 0, count = 0, print = "";
  let sign: WebGLTexture | null = null;

  function program(kind: Kind): Prog {
    return (progs[kind] ??= link(kind, FRAG[kind]));
  }
  function link(kind: string, frag: string): Prog {
    const p = g.createProgram()!;
    for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, frag]] as const) { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(`${kind}: ${g.getShaderInfoLog(s)}`); }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? "link");
    const u: Prog["u"] = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) { const name = g.getActiveUniform(p, i)!.name; u[name.replace("[0]", "")] = g.getUniformLocation(p, name); }
    return { p, u };
  }
  const texture = () => { const t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  /** The hotel's name, standing in the sea outside the first window. */
  function writeSign() {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 540;
    const x = c.getContext("2d"); if (!x) return;
    const face = getComputedStyle(document.documentElement).getPropertyValue("--font-young") || "Georgia";
    x.fillStyle = "#000"; x.fillRect(0, 0, 2048, 540); x.fillStyle = "#fff"; x.font = `452px ${face}, Georgia, serif`; x.textAlign = "center";
    const w = x.measureText("Wrackney").width; x.translate(1024, 392); x.scale(Math.min(1, 2010 / w), 1); x.fillText("Wrackney", 0, 0);
    sign ??= texture(); g.bindTexture(g.TEXTURE_2D, sign); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); print = "";
  }
  const say = (s: string) => { status.log.push(s); };
  const photo = (on: boolean) => { canvas.parentElement?.toggleAttribute("data-hidden", on); if (status.photo !== on) { status.photo = on; changed(); } };
  const card = g.getExtension("WEBGL_debug_renderer_info"); say(`${g.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : g.RENDERER)}, sheet ${maxTex}, lite ${lite}`);
  writeSign(); void document.fonts.ready.then(() => { if (!dead) writeSign(); });

  /** Only the scene on show, the one on its way and one more stay on the graphics card. */
  function tidy(key: string) {
    for (const old of [...sets.keys()]) {
      if (sets.size <= (lite ? 1 : 2)) break;
      if (old === key || old === now?.key || old === next_?.key || old === asked) continue;
      const job = sets.get(old)!; sets.delete(old); void job.then((s) => g.deleteTexture(s.tex), () => {});
    }
  }
  /** Reads the finished sheet back at a small size. A card that ran out of memory leaves it black without saying so. */
  function missing(tex: WebGLTexture, cols: number, seen: boolean[]) {
    const W = cols * 32, H = 96, px = new Uint8Array(W * H * 4), out = texture(), fb = g.createFramebuffer();
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, out, 0);
    const { p, u } = check(); g.useProgram(p); g.viewport(0, 0, W, H); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex); g.uniform1i(u.T, 0); g.uniform2f(u.res, W, H);
    g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, px);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.deleteTexture(out);
    const lit = seen.map(() => false);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4] > 3) lit[Math.floor(y / 32) * cols + Math.floor(x / 32)] = true;
    const err = g.getError(), gone = seen.flatMap((v, n) => (v && !lit[n] ? [n] : []));
    return err !== g.NO_ERROR ? `reading back, code ${err}` : gone.length ? `blank ${gone.join()} of ${seen.length}` : "";
  }
  let checker: Prog | null = null;
  const check = () => (checker ??= link("check", CHECK));

  function load(id: SceneId, shape: "w" | "t") {
    const key = `${id}-${shape}`, had = sets.get(key);
    if (had) { sets.delete(key); sets.set(key, had); return had; }
    const job = (async (): Promise<Loaded> => {
      const shot = (data as unknown as Record<string, Shot>)[key], kind = kindOf(id), names = LAYERS[kind], cols = names.length > 9 ? 4 : 3;
      const pics = await Promise.all(names.map(async (n) => { const i = new Image(); i.src = `/scenes/${key}/${n}.webp`; await i.decode(); return i; }));
      if (dead) throw new Error("stopped");
      const [w0, h0] = shot.size, most = Math.min(1, maxTex / (w0 * cols), maxTex / (h0 * 3)), c = document.createElement("canvas"), pen = c.getContext("2d", { willReadFrequently: true });
      if (!pen) throw new Error("no canvas");
      // Which pictures have something in them, so an empty one can be told from a dark one.
      c.width = c.height = 32; const seen = pics.map((p) => { pen.drawImage(p, 0, 0, 32, 32); return pen.getImageData(0, 0, 32, 32).data.some((v, n) => n % 4 === 0 && v > 24); });
      let tex: WebGLTexture | null = null;
      // Picture by picture is the lightest way in. Some Intel Macs lose sheets filled like that, so then the whole sheet goes over in one piece.
      for (const [part, whole] of WAYS.slice(lite ? lite + 1 : 0)) {
        tidy(key); while (g.getError() !== g.NO_ERROR);
        const k = most * part, w = Math.floor(w0 * k), h = Math.floor(h0 * k), W = w * cols, H = h * 3, t = texture();
        g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
        if (whole) {
          c.width = W; c.height = H; pen.fillRect(0, 0, W, H); pics.forEach((p, n) => pen.drawImage(p, (n % cols) * w, Math.floor(n / cols) * h, w, h));
          g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(pen.getImageData(0, 0, W, H).data.buffer)); c.width = c.height = 1;
        } else {
          g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, null);
          if (k < 1) { c.width = w; c.height = h; }
          pics.forEach((p, n) => { if (k < 1) pen.drawImage(p, 0, 0, w, h); g.texSubImage2D(g.TEXTURE_2D, 0, (n % cols) * w, Math.floor(n / cols) * h, g.RGBA, g.UNSIGNED_BYTE, k < 1 ? c : p); });
        }
        const err = g.getError(), lost = err === g.NO_ERROR ? missing(t, cols, seen) : `code ${err}`; say(`${key} ${W}x${H} ${whole ? "in one piece" : "in parts"}: ${lost ? `failed, ${lost}` : "ok"}`);
        if (!lost) { tex = t; break; }
        g.deleteTexture(t);
        for (const old of [...sets.keys()]) if (old !== key && old !== now?.key) { const j = sets.get(old)!; sets.delete(old); void j.then((s) => g.deleteTexture(s.tex), () => {}); }
      }
      if (!tex) throw new Error(LOST);
      return { key, id, shape, shot, tex, kind, ...camera(shot) };
    })();
    sets.set(key, job);
    job.catch(() => { if (sets.get(key) === job) sets.delete(key); });
    return job;
  }

  function draw(t: number) {
    timer = 0;
    if (dead) return;
    const gap = t - last, dt = Math.min(0.25, gap / 1000), still = calm.matches; last = t;
    raf = 0;
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (cw > 1 && ch > 1 && !document.hidden && !status.paused) frame(cw, ch, gap, dt, still);
    next();
  }
  const next = () => { if (dead || raf || timer) return; const go = () => { timer = 0; raf = requestAnimationFrame(draw); }; if (rest) timer = window.setTimeout(go, rest); else go(); };

  function frame(cw: number, ch: number, gap: number, dt: number, still: boolean) {
    const shape = want.scene !== "table" && cw / ch < 0.85 ? "t" : "w", key = `${want.scene}-${shape}`;
    if (key !== asked) { if (tried !== key) { tried = key; fails = 0; if (status.photo && status.live) photo(false); } asked = key; load(want.scene, shape).then((s) => { if (asked === key && sets.has(key)) { if (now && now.id === s.id) now = s; else next_ = s; } }, (e: unknown) => { say(`${key}: ${e instanceof Error ? e.message : String(e)}`); if (dead || asked !== key) return; if (++fails < 3 && !(e instanceof Error && e.message === LOST)) window.setTimeout(() => { if (asked === key) asked = ""; }, 700 * fails); else photo(true); }); }
    // Lamps go down, the scene changes in the dark, lamps come up.
    const leaving = !!now && now.id !== want.scene;
    if (still) { if (next_ && next_.key === asked) { now = next_; next_ = null; } fade = now ? 1 : 0; }
    else { fade = Math.max(0, Math.min(1, fade + (leaving ? -dt * 3.2 : now ? dt * 1.5 : 0))); if (next_ && next_.key === asked && (fade <= 0 || !now)) { now = next_; next_ = null; fade = 0; } }
    if (!now) return;
    const s = now, k = (rate: number) => (still ? 1 : 1 - Math.exp(-dt * rate)), E = eased;
    E.level += (want.level - E.level) * k(want.held ? 14 : status.touched ? 5 : 1.6);
    E.lit = mix(E.lit, want.lit, k(6)); E.window += (want.window - E.window) * k(6); E.hand += (want.hand - E.hand) * k(4); E.walk += (want.walk - E.walk) * k(3.2);
    let turn = ((want.lampAngle - E.lampAngle + 12) % 8 + 8) % 8 - 4; if (Math.abs(turn) < 1e-4) turn = 0; E.lampAngle = (E.lampAngle + turn * k(5) + 8) % 8;
    E.at = [E.at[0] + (want.at[0] - E.at[0]) * k(7), E.at[1] + (want.at[1] - E.at[1]) * k(7)];
    const L = E.level, nightNow = want.night ?? smooth(0.7, 2.35, L); E.night += (nightNow - E.night) * k(9);
    if (!still) { clock += Math.min(0.05, dt); mx += (mouse.x - mx) * k(3); my += (mouse.y - my) * k(3); } else { mx = my = vel = 0; }
    if (!still) vel += ((L - prev) / Math.max(dt, 0.008) - vel) * 0.12; prev = L;

    const A = cw / ch, room = ROOM[s.id], keep = s.kind === "table" ? [0.5 + (E.at[0] / 2.25) * 0.42, 0.5] : s.kind === "window" ? (s.shape === "t" ? [s.id === "home" ? 0.62 : 0.5, 0.42] : room.keep) : s.kind === "road" ? [0.5, 0.5] : [0.5, 0.5];
    let cx = 1, cy = 1; if (A > s.asp) cy = s.asp / A; else cx = A / s.asp; const zoom = s.kind === "window" ? 1.035 : 1.02; cx /= zoom; cy /= zoom;
    let ox = (1 - cx) * keep[0] + (s.kind === "window" ? mx * 0.007 : 0), oy = (1 - cy) * keep[1] + (s.kind === "window" ? my * 0.005 : 0);
    if (s.kind === "island") ({ cx, cy, ox, oy } = islandCrop(A, s.asp, s.shape === "t"));
    const put = (p: readonly number[]): [number, number] => { const q = s.put(p); return [((q[0] - ox) / cx) * cw, ((q[1] - oy) / cy) * ch]; };

    // With reduced motion, only draw when something is different.
    const now_ = [s.key, cw, ch, scale, fade, L, E.lit, E.window, E.lampAngle, E.at, E.walk, E.hand, E.night].flat().map((v) => (typeof v === "number" ? v.toFixed(3) : v)).join();
    if (!still || now_ !== print) { print = now_; paint(s, cw, ch, cx, cy, ox, oy, L); measure(gap, still); }

    const G = s.shot.G ?? [], base = s.put([0, 0.54, 0])[1], one = s.put([0, 0.54, 1])[1];
    frames.forEach((f) => f({
      dt, put, id: s.id,
      line: room ? put([room.edge, 0.54, Math.max(room.sill, L)]) : [0, 0],
      lamps: G.map((q) => { const [x, y] = put(q.slice(0, 3)); return [x, y, ((q[3] / s.put(q.slice(0, 3))[2] / s.shot.tx) * 0.5 / cx) * cw]; }),
      levelAt: (y) => ((y / ch) * cy + oy - base) / (one - base),
    }));
    if (!status.live && fade > 0.02) { status.live = true; photo(false); canvas.parentElement?.setAttribute("data-live", "true"); }
    canvas.parentElement?.setAttribute("data-scene", s.id);
  }

  function paint(s: Loaded, cw: number, ch: number, cx: number, cy: number, ox: number, oy: number, L: number) {
    const r = Math.min(devicePixelRatio || 1, 1.75) * (full ? 1 : scale), W = Math.max(2, Math.floor(cw * r)), H = Math.max(2, Math.floor(ch * r)), E = eased, N = E.night;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const { p, u } = program(s.kind), tiles = LAYERS[s.kind].length > 9 ? 4 : 3, sh = s.shot;
    g.useProgram(p); g.viewport(0, 0, W, H); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, sign); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, s.tex);
    g.uniform1i(u.T, 0); g.uniform1i(u.S, 1); g.uniform1i(u.cols, tiles); g.uniform2f(u.res, W, H); g.uniform2f(u.tile, 1 / tiles, 1 / 3); g.uniform2f(u.crop, cx, cy); g.uniform2f(u.offs, ox, oy);
    g.uniform3fv(u.C, sh.loc); g.uniform3fv(u.X, s.X); g.uniform3fv(u.Y, s.Y); g.uniform3fv(u.Z, s.Z); g.uniform2f(u.mouse, mx, my); g.uniform1f(u.t, clock); g.uniform1f(u.night, N); g.uniform1f(u.tall, s.shape === "t" ? 1 : 0); g.uniform1f(u.fade, fade); g.uniform1fv(u.mx, [...sh.max, ...Array(12).fill(1)].slice(0, 12));
    const share = (L - LOW) / (HIGH - LOW);
    if (s.kind === "window") {
      const room = ROOM[s.id], G = sh.G!, tall = s.shape === "t";
      g.uniform1f(u.L, L); g.uniform1f(u.moon, s.id === "home" && tall ? -0.085 : room.moon); g.uniform1f(u.name, s.id === "home" ? 1 : 0); g.uniform1f(u.asp, 1 / s.asp); g.uniform2f(u.tn, tall ? 3.25 : 7.5, tall ? 0.857 : 1.98); g.uniform1f(u.vel, Math.max(-1, Math.min(1, vel)));
      const bc = [0.62, 1.17, 1.67, 2.18, 2.75].map((h, i) => {
        const e = [0, 0.03, 0.06, 0.16, 0.34][i], up = mix(mix([0.95, 0.3, 0.1], [0.085, 0.055, 0.12], smooth(0.04, 0.34, e)), [0.015, 0.036, 0.062], N), sand = mix([0.22, 0.085, 0.05], [0.01, 0.025, 0.03], N), ab = i < 2 ? mix(sand, up, i * 0.75) : up, dp = Math.max(0, L - h);
        const un = [0.008, 0.27, 0.275].map((v, j) => v * Math.exp(-dp * [1.4, 0.42, 0.4][j]) * (1 - 0.22 * N));
        return mix(un, ab, smooth(L - 0.22, L + 0.22, h));
      }).flat().map((v) => v * E.window);
      g.uniform3fv(u.bc, bc); g.uniform3f(u.lit, E.lit[0], E.lit[1], E.lit[2]); g.uniform4fv(u.ball, G.flat());
      const halo: number[] = [], back: number[] = [];
      for (const q of G) { const c = s.put(q.slice(0, 3)), m = s.put([q[0] - mx * 0.1, 1.08 - q[1], q[2]]); halo.push(c[0], c[1], 0); back.push(m[0], m[1], ((q[3] / m[2]) / sh.tx) * 0.5); }
      g.uniform3fv(u.globe2, halo); g.uniform3fv(u.mir, back);
      const b = room.steam ? s.put(room.steam) : [0, 0]; g.uniform4f(u.steam, b[0], b[1], room.steam ? (tall ? 0.26 : 0.12) : 0, tall ? 0.36 : 0.42);
    } else if (s.kind === "island") { g.uniform1f(u.L, -0.34 + share * 1.42); g.uniform1f(u.lamp, E.lampAngle); g.uniform4f(u.box, -6.6, 6.6, -8.6, 4); g.uniform2fv(u.hr, sh.hr!); }
    else if (s.kind === "table") { g.uniform3f(u.at, E.at[0], E.at[1], 0.98); g.uniform4f(u.grid, -2.25, 1.5, 1.25, 1.25); }
    else {
      const x = share * 1.24 - 0.87; g.uniform1f(u.L, x < 0 ? x * 0.6 : x * 1.7); g.uniform1f(u.moon, -0.1); g.uniform1f(u.walk, E.walk); g.uniform1f(u.hand, E.hand); g.uniform2fv(u.hr, sh.hr!);
      g.uniform3fv(u.posts, sh.posts!.slice(0, 11).flat()); g.uniform3fv(u.lan, sh.lan!.flat()); g.uniform3fv(u.house, sh.posts![11]);
    }
    g.drawArrays(g.TRIANGLES, 0, 3);
  }

  /** Two small trial frames set the detail level, then it keeps adjusting. */
  function measure(gap: number, still: boolean) {
    if (full) { scale = 1; return; }
    if (probe < 3) {
      const a = performance.now(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); const ms = performance.now() - a;
      if (++probe === 3) { scale = Math.max(0.3, Math.min(1, 0.35 * Math.sqrt(13 / Math.max(0.5, ms)))); rest = ms > 45 ? Math.min(500, ms * 2) : 0; if (still && rest) scale = 0.5; print = ""; }
      return;
    }
    if (still) return;
    if (gap - rest > 26) slow++;
    if (++count % 30 === 0) { if (slow > 18) { if (scale > 0.42) scale = Math.max(0.38, scale * (gap > 90 ? 0.6 : 0.82)); else if (gap - rest > 90) rest = Math.min(500, rest + 150); } slow = 0; }
  }
  let mx = 0, my = 0, fails = 0, tried = "", next_: Loaded | null = null;
  const lost = (e: Event) => { e.preventDefault(); say(`crashed while showing ${want.scene}`); stop(); photo(true); crashed(); };
  canvas.addEventListener("webglcontextlost", lost);
  function stop() { dead = true; cancelAnimationFrame(raf); clearTimeout(timer); status.live = false; canvas.parentElement?.removeAttribute("data-live"); }
  raf = requestAnimationFrame(draw);
  return () => { stop(); canvas.removeEventListener("webglcontextlost", lost); g.getExtension("WEBGL_lose_context")?.loseContext(); };
}
