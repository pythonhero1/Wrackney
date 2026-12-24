import { roomBy } from "@/data/rooms";
import type { ViewId } from "@/lib/views";
const first: Record<string, ViewId> = { "/": "hero", "/rooms": "hotel", "/island": "hero", "/table": "door", "/getting-here": "road", "/book": "boat", "/about": "light" };
/** The view a page opens on. */
export const firstView = (path: string): ViewId => first[path] ?? roomBy(path.split("/")[2])?.view ?? "hero";
