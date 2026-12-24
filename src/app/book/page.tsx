import type { Metadata } from "next";
import { Suspense } from "react";
import { Booking } from "@/components/Booking";
export const metadata: Metadata = { title: "Book a stay", description: "Choose your dates around the tide, then a room. A working demo that takes no payment." };
export default function Book() {
  return <Suspense fallback={<div className="min-h-[1600px]" />}><Booking /></Suspense>;
}
