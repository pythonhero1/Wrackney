import Link from "next/link";
import { Backdrop } from "@/components/Backdrop";
import { Tide } from "@/components/Tide";
export default function NotFound() {
  return <section data-scene-area className="relative h-svh min-h-[560px] overflow-hidden"><Backdrop scene="home" level={100} lit={[0, 0, 1]} force /><Tide /><div className="foot"><h1 className="huge max-w-[8em]">This page is under water</h1><div className="max-w-[20em]"><p>It may come back at low tide. Probably not, though.</p><Link href="/" className="btn btn-lamp mt-4">Back to dry land</Link></div></div></section>;
}
