/** A headline whose words come up out of the water, one after another. */
export const Rise = ({ text }: { text: string }) => <>{text.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="rise"><span style={{ "--n": i } as React.CSSProperties}>{w}</span></span></span>)}</>;
