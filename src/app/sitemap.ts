import type { MetadataRoute } from "next";
import { rooms } from "@/data/rooms";
import { siteUrl as base } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/rooms", ...rooms.map((r) => `/rooms/${r.slug}`), "/island", "/table", "/getting-here", "/book", "/about"].map((u) => ({ url: base + u })); }
