"use client";
import Link from "next/link";
import { rooms, roomBy } from "@/data/rooms";
import { sea, useScene, type SceneId } from "@/engine/state";
import { pounds } from "@/lib/booking";
import { Tide } from "./Tide";
/** Four rooms, one stage: choose a name and the lamps go down, then come up in the next room. */
export function RoomPicker() {
  const scene = useScene(), on = roomBy(scene) ?? rooms[1];
  return (
    <section data-scene-area className="relative h-svh min-h-[620px] overflow-hidden">
      <Tide />
      <div className="foot !flex-col !items-stretch">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4"><h1 className="huge">Choose a window</h1><div aria-live="polite" className="max-w-[24em]"><p>{on.line}</p><Link href={`/rooms/${on.slug}`} className="btn btn-lamp mt-4">Step inside, {pounds(on.price)} a night</Link></div></div>
        <div role="group" aria-label="Rooms" className="grid grid-cols-2 gap-x-8 gap-y-1 min-[760px]:grid-cols-4">{rooms.map((r) => <button key={r.slug} type="button" aria-pressed={on === r} className="pick" onClick={() => sea.enter(r.slug as SceneId)} onPointerEnter={(e) => { if (e.pointerType === "mouse" && scene !== r.slug) sea.enter(r.slug as SceneId); }}>{r.name}</button>)}</div>
      </div>
    </section>
  );
}
