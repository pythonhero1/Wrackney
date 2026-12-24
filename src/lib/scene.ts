"use client";
// What the 3D stage should be showing. Pages write to it, the stage reads it on every frame.
import type { ViewId } from "@/lib/views";
export type Point = [number, number, number];
export const scene: {
  view: ViewId;
  /** A path of views driven by scrolling. `at` runs from 0 to path.length - 1. */
  rail: { path: ViewId[]; at: number } | null;
  /** 0 to 1: pull the picture back so it sits inside a room's window. */
  debug: 0 | 1 | 2;
  /** Labels pinned to places on the island. */
  pins: Map<HTMLElement, Point>;
  /** The page is covering the stage, so it can rest. */
  covered: boolean;
  arrived: ViewId | null;
  /** Add ?full to an address to keep full detail, for taking pictures on a machine without a graphics chip. */
  full: boolean;
} = { view: "hero", rail: null, debug: 0, pins: new Map(), covered: false, arrived: null, full: typeof location !== "undefined" && new URLSearchParams(location.search).has("full") };
