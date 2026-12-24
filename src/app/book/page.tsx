import type { Metadata } from "next";
import { Suspense } from "react";
import { Booking } from "@/components/Booking";
import { Rise } from "@/components/Rise";
import { Scene } from "@/components/Scene";
export const metadata: Metadata = { title: "Book a stay", description: "Choose your dates around the tide, then a room. A working demo that takes no payment." };
export default function Book() {
  return (
    <div className="veil wrap pb-20 pt-[calc(var(--head)+3vh)]"><Scene view="boat" hour={700} /><h1 className="mb-8 max-w-[10em] text-[clamp(2.1rem,4.4vw,4.2rem)] text-white [text-shadow:0_2px_40px_#04222c,0_0_10px_#04222c99]"><Rise text="Book around the sea" /></h1><div data-solid><Suspense fallback={<div className="card min-h-[900px]" />}><Booking /></Suspense></div></div>
  );
}
