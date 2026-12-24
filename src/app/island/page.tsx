import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { IslandTable } from "@/components/IslandTable";
import { Tour } from "@/components/Tour";
export const metadata: Metadata = { title: "The island", description: "The whole island carved in stone, on a table. Swing the lamp round it and fill the tray with the tide." };
export default function Island() {
  return (
    <>
      <Backdrop scene="island" level={44} />
      <IslandTable />
      <section data-cover className="cover bg-night"><h2 className="huge wrap py-[clamp(72px,10vw,150px)]">Five places, and the best tide for each</h2><Tour /></section>
      <Footer />
    </>
  );
}
