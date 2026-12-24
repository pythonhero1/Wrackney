import type { Metadata } from "next";
import { Backdrop } from "@/components/Backdrop";
import { Crossing, TideTable } from "@/components/Crossing";
import { Footer } from "@/components/Footer";
import { Journey } from "@/components/Journey";
export const metadata: Metadata = { title: "Getting here", description: "Watch the road go under tonight, see a seven-day tide table, and find out what to do if you miss it." };
export default function GettingHere() {
  return (
    <>
      <Backdrop scene="road" level={30} force />
      <Crossing />
      <div data-cover><Journey /></div>
      <section className="cover bg-lamp text-ink"><div className="wrap py-[clamp(64px,8vw,130px)]"><h2 className="big mb-10">The next seven days</h2><TideTable /></div></section>
      <Footer />
    </>
  );
}
