import Link from "next/link";
import { Scene } from "@/components/Scene";
export default function NotFound() {
  return <section className="screen wrap flex items-center"><Scene view="hero" hour={760} tide="high" /><div className="card max-w-[440px]"><h1 className="text-[2.6rem]">This page is under water</h1><p className="mt-4">It may come back at low tide. Probably not, though.</p><Link href="/" className="btn btn-yel mt-6">Back to dry land</Link></div></section>;
}
