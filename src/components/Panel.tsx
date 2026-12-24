/** Page content that slides up over the island. */
export const Panel = ({ children, className = "", first = true }: { children: React.ReactNode; className?: string; first?: boolean }) => (
  <div {...(first ? { "data-cover": "" } : {})} className={`relative z-10 ${first ? "rounded-t-[34px]" : ""} bg-chalk ${className}`}>{children}</div>
);
