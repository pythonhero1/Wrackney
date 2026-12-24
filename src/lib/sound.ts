"use client";
// Waves made from filtered noise: no audio file to download. Starts only when the visitor asks.
import { now } from "@/lib/clock";
import { tideAt } from "@/lib/tide";
let ctx: AudioContext | null = null, timer = 0;
export function setSound(on: boolean) {
  if (!on) { clearInterval(timer); void ctx?.suspend(); return; }
  if (!ctx) {
    ctx = new AudioContext();
    const c = ctx, buf = c.createBuffer(2, c.sampleRate * 6, c.sampleRate), out = c.createGain();
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let b = 0; for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 6; } const f = c.sampleRate / 2; for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[d.length - f + i] * (1 - k); } }
    out.gain.value = 0.5; out.connect(c.destination);
    for (const [rate, freq, period, amt] of [[1, 520, 0.11, 0.35], [0.7, 1500, 0.083, 0.14], [0.45, 240, 0.05, 0.3]]) {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      s.buffer = buf; s.loop = true; s.loopEnd = 5.5; s.playbackRate.value = rate; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = amt; l.frequency.value = period; lg.gain.value = amt * 0.8;
      s.connect(f).connect(g).connect(out); l.connect(lg).connect(g.gain); s.start(); l.start();
    }
    timer = window.setInterval(() => out.gain.setTargetAtTime(0.4 + 0.25 * tideAt(now.day, now.minute), c.currentTime, 0.6), 500);
  }
  void ctx.resume();
}
