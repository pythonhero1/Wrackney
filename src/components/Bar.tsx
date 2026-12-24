import { crossings } from "@/lib/tide";
/** One day from 6 am to 10 pm: sand where the road is open, water where it is covered. */
export const Bar = ({ day, className = "h-2", water = "#2a8987" }: { day: Date; className?: string; water?: string }) => (
  <span aria-hidden="true" className={`relative block overflow-hidden rounded-full ${className}`} style={{ background: water }}>{crossings(day).map(([a, b]) => <span key={a} className="absolute inset-y-0 bg-[#e6cb8d]" style={{ left: `${(a - 360) / 9.6}%`, width: `${(b - a) / 9.6}%` }} />)}</span>
);
