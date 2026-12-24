export type V3 = [number, number, number];
export type View = { size: number[]; loc: number[]; to: number[]; tx: number };
const len = (v: number[]) => Math.hypot(...v), dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (v: number[]) => v.map((x) => x / len(v)) as V3;
const cross = (a: number[], b: number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The camera a scene was rendered with. `put` says where in the picture a point of the scene is, from 0 to 1, and how far away. */
export function camera(shot: View) {
  const f = unit(shot.to.map((v, i) => v - shot.loc[i])), ax = unit(cross(f, [0, 0, 1])), ay = cross(ax, f), asp = shot.size[0] / shot.size[1], tx = shot.tx, ty = tx / asp;
  const put = (q: readonly number[]): V3 => { const v = q.map((a, i) => a - shot.loc[i]), z = dot(v, f); return [(dot(v, ax) / z / tx) * 0.5 + 0.5, 0.5 - (dot(v, ay) / z / ty) * 0.5, z]; };
  return { asp, put, X: ax.map((v) => v * tx) as V3, Y: ay.map((v) => v * ty) as V3, Z: f.map((v) => -v) as V3 };
}
/** Which part of the island picture a window of this shape shows. */
export function islandCrop(A: number, asp: number, tall: boolean) {
  let cx = 1, cy = 1; if (A > asp) cy = asp / A; else cx = A / asp;
  cx /= 1.02; cy /= 1.02;
  return { cx, cy, ox: (1 - cx) * 0.5 - (tall ? 0 : 0.065), oy: tall ? (1 - cy) * 0.55 : 0 };
}
