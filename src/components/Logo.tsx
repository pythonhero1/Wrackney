export const Mark = ({ className = "size-8" }: { className?: string }) => (
  <svg viewBox="0 0 30 30" aria-hidden="true" className={className}><circle cx="15" cy="15" r="15" fill="#ffc917" /><path d="M0 17c4-4 7-4 10-1s6 3 10-.5 7-3.5 10-1A15 15 0 0 1 0 17z" fill="#0a3a47" /></svg>
);
export const Logo = () => <span className="flex items-center gap-2.5 font-serif text-[1.7rem] leading-none tracking-tight"><Mark />Wrackney</span>;
