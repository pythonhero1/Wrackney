import cams from "@/data/views.json";
// Where the camera can stand. `w` and `t` say which part of the square picture to keep on wide and tall screens.
type Focus = [number, number];
const list = {
  hero: { w: [0.5, 0.3], t: [0.62, 0.2] },
  hotel: { src: "hero", zoom: 1.45, tz: 1.08, w: [0.74, 0.3], t: [0.6, 0.2] },
  turn: { w: [0.5, 0.35], t: [0.62, 0.3] },
  road: { w: [0.5, 0.55], t: [0.5, 0.5] },
  cross: { w: [0.5, 0.4], t: [0.42, 0.5] },
  door: { w: [0.5, 0.4], t: [0.6, 0.5] },
  pool: { zoom: 1.15, tz: 1.3, w: [1, 0.75], t: [0.4, 1] },
  huts: { zoom: 1.15, tz: 1.3, w: [0, 0.65], t: [0.42, 1] },
  light: { tz: 1.3, w: [0.5, 0.55], t: [0.55, 0.6] },
  boat: { tz: 1.2, w: [0.5, 0.45], t: [0.36, 1] },
  "w-causeway": { w: [0.5, 0.5], t: [0.5, 0.5] },
  "w-pool": { w: [0.5, 0.6], t: [0.5, 0.5] },
  "w-loft": { w: [0.5, 0.5], t: [0.5, 0.5] },
  "w-lamp": { w: [0.5, 0.6], t: [0.5, 0.5] },
} satisfies Record<string, { src?: string; zoom?: number; tz?: number; w: Focus; t: Focus }>;
export type ViewId = keyof typeof list;
type Cam = { loc: number[]; to: number[]; lens: number };
export const viewOf = (id: ViewId) => {
  const v: { src?: string; zoom?: number; tz?: number; w: Focus; t: Focus } = list[id], src = v.src ?? id;
  return { ...v, src, zoom: v.zoom ?? 1, tz: v.tz ?? v.zoom ?? 1, cam: (cams as Record<string, Cam>)[src] };
};
export const viewIds = Object.keys(list) as ViewId[];
