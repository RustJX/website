import { useEffect, useRef } from "react";

// The reveal strokes follow the spines of the original SVG letters.
// Starting outside the silhouette keeps their flat terminals crisp.
const letters = [
  { id: "r", spines: ["M39 336V225C39 117 124 37 229 37H344"] },
  { id: "j", spines: ["M172 244H289C379 244 452 174 452 83V-58"] },
  { id: "x", spines: [
    "M547 -58C560 55 613 139 704 139S848 55 861 -58",
    "M861 338C848 224 795 139 704 139S560 224 547 338",
  ] },
];

export function BuildMark({ placement = "cta" }: { placement?: "hero" | "cta" }) {
  const mark = useRef<HTMLDivElement>(null);
  const hero = placement === "hero";
  const metal = `${placement}-metal`;

  useEffect(() => {
    const node = mark.current;
    if (!node || !window.IntersectionObserver) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .55) return;
      node.dataset.phase = "reveal";
      observer.disconnect();
    }, { threshold: .55 });

    node.dataset.phase = "ready";
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={mark} className={hero ? "build-mark landing-mark" : "build-mark"}
    role={hero ? "img" : undefined} aria-label={hero ? "RustJX" : undefined} aria-hidden={hero ? undefined : true}>
    <svg viewBox={hero ? "0 0 892 280" : "-40 -44 984 388"} focusable="false">
      <defs>
        <linearGradient id={metal} gradientUnits="userSpaceOnUse" x1="290" y1="-165" x2="570" y2="466">
          <stop stopColor="#747982" />
          <stop offset=".32" stopColor="#edece7" />
          <stop offset=".49" stopColor="#b0b4ba" />
          <stop offset=".61" stopColor="#787f89" />
          <stop offset=".83" stopColor="#cad0d5" />
          <stop offset="1" stopColor="#92969b" />
        </linearGradient>
      </defs>
      {letters.map(({ id, spines }) => {
        const letter = `/assets/rustjx-logo.svg#letter-${id}`;
        const mask = `${placement}-reveal-${id}`;
        return <g key={id} className={`build-letter build-letter-${id}`}>
          <mask id={mask} maskUnits="userSpaceOnUse" x="-60" y="-80" width="1020" height="440">
            {spines.map(d => <path key={d} d={d} pathLength="1" className="build-ink"
              fill="none" stroke="white" strokeWidth="128" />)}
          </mask>
          <use href={letter} fill="#34373b" />
          <use href={letter} fill={`url(#${metal})`} mask={`url(#${mask})`} />
          <use href={letter} className="build-outline" fill="none" stroke="#f4f3ec" strokeWidth="2.8" />
        </g>;
      })}
    </svg>
  </div>;
}
