"use client";
// The visitor's own clock. It is empty on the server, so pages can be static.
import { useSyncExternalStore } from "react";
let snap: Date | null = null;
const minute = (d: Date) => Math.floor(+d / 6e4);
const read = () => { const d = new Date(); if (!snap || minute(d) !== minute(snap)) snap = d; return snap; };
const listen = (f: () => void) => { const i = setInterval(f, 5000); return () => clearInterval(i); };
/** Now, to the minute. */
export const useNow = () => useSyncExternalStore(listen, read, () => null);
