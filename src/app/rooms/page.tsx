import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { RoomPicker } from "@/components/RoomPicker";
import { SideBySide } from "@/components/SideBySide";
export const metadata: Metadata = { title: "Rooms", description: "Four rooms, each with its own window on the tide, from £240 a night." };
export default function Rooms() {
  return (
    <>
      <Backdrop scene="pool" level={48} />
      <RoomPicker />
      <SideBySide />
      <Footer />
    </>
  );
}
