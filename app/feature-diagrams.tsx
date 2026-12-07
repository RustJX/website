import { useEffect, useRef, type ReactNode } from "react";

function Diagram({ label, wide = false, children }: { label: string; wide?: boolean; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = frame.current;
    const card = node?.closest("a");
    if (!node || !card) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let interval: number | undefined;
    const play = () => {
      if (!motion.matches && !document.hidden) node.dataset.playing = "";
    };
    const reset = () => { delete node.dataset.playing; };
    const sync = () => {
      window.clearInterval(interval);
      if (visible && !motion.matches && !document.hidden) {
        play();
        interval = window.setInterval(play, 6000);
      } else {
        reset();
      }
    };
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .65;
      sync();
    }, { threshold: .65 });
    observer?.observe(node);
    card.addEventListener("pointerenter", play);
    card.addEventListener("focus", play);
    node.addEventListener("animationend", reset);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(interval);
      observer?.disconnect();
      card.removeEventListener("pointerenter", play);
      card.removeEventListener("focus", play);
      node.removeEventListener("animationend", reset);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <div ref={frame} className={wide ? "feature-figure wide" : "feature-figure"}>
    <svg className="feature-diagram" viewBox={wide ? "0 0 450 140" : "0 0 280 140"}
      role="img" aria-label={label} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  </div>;
}

const routeTrace = "M134 63h14q6 0 6 6v3q0 6 6 6h13";

export function RoutingDiagram() {
  return <Diagram label="The docs folder contains page.tsx and page.rs, which serve the /docs route.">
    <g className="diagram-lines">
      <path d="M12 19h12l4 4h16v13H12z" fill="#403337" stroke="currentColor" />
      <path d="M22 43v49q0 5 5 5h8M22 59q0 5 5 5h8" />
      <path d="M40 54h9l5 5v13H40z M49 54v5h5 M40 87h9l5 5v13H40z M49 87v5h5" />
    </g>
    <text x="52" y="33">docs/</text>
    <text x="62" y="68" className="diagram-accent">page.tsx</text>
    <text x="62" y="101">page.rs</text>
    <path d={routeTrace} className="diagram-lines" />
    <path d={routeTrace} pathLength="100" className="diagram-cue route-signal"
      stroke="#ffe0bf" strokeWidth="2" strokeDasharray="17 110" opacity="0" />
    <path d="m169 74 5 4-5 4" className="diagram-accent-line" />
    <g className="diagram-window">
      <rect x="181" y="41" width="93" height="66" rx="6" /><path d="M181 56h93" />
    </g>
    <circle cx="190" cy="49" r="1.7" fill="currentColor" /><circle cx="197" cy="49" r="1.7" fill="currentColor" />
    <text x="227" y="85" textAnchor="middle" className="diagram-accent">/docs</text>
  </Diagram>;
}

export function PrefetchDiagram() {
  return <Diagram label="Hovering over the /docs link loads its page data into the navigation cache before a click.">
    <rect x="10" y="51" width="91" height="34" rx="17" className="diagram-window" />
    <g transform="translate(22 61)" stroke="currentColor" strokeWidth="1.6">
      <path d="m6 5 3-3a4 4 0 0 1 6 6l-3 3m-2-2-3 3a4 4 0 0 1-6-6l3-3m1 6 6-6" />
    </g>
    <text x="47" y="73" className="diagram-accent">/docs</text>
    <path className="diagram-cue prefetch-cursor" d="m76 77 3 21 5-6 7-2z"
      fill="#f3e7cf" stroke="#252222" strokeWidth="1.5" />
    <path d="M106 68h74" className="diagram-lines" strokeDasharray="2 5" />
    <path d="m175 64 5 4-5 4" className="diagram-accent-line" />
    <circle className="diagram-cue prefetch-packet" cx="108" cy="68" r="3.5" fill="currentColor" opacity="0" />
    <g className="diagram-window">
      <rect x="202" y="35" width="66" height="45" rx="5" />
      <rect x="196" y="41" width="66" height="45" rx="5" />
    </g>
    <g className="diagram-cue prefetch-cache-sheet">
      <rect className="diagram-window" x="190" y="47" width="66" height="45" rx="5" />
      <text x="223" y="74" textAnchor="middle" className="diagram-accent">{'{ }'}</text>
    </g>
    <text x="225" y="113" textAnchor="middle">Cache</text>
  </Diagram>;
}

export function CacheDiagram() {
  return <Diagram label="Invalidating /docs drops that cache entry. The other cached paths stay available.">
    <rect className="diagram-window" x="27" y="15" width="226" height="30" rx="5"/>
    <text x="43" y="35">/</text>
    <path className="diagram-lines" d="m219 30 4 4 9-9"/>
    <g className="diagram-cue cache-entry">
      <rect x="27" y="55" width="226" height="30" rx="5" stroke="currentColor" strokeDasharray="4 5"/>
      <text x="43" y="75" className="diagram-accent">/docs</text>
      <path className="diagram-accent-line" d="m220 65 10 10m0-10-10 10"/>
    </g>
    <g className="diagram-cue cache-following">
      <rect className="diagram-window" x="27" y="95" width="226" height="30" rx="5"/>
      <text x="43" y="115">/about</text>
      <path className="diagram-lines" d="m219 110 4 4 9-9"/>
    </g>
  </Diagram>;
}

const binaryInputs = [
  "M115 30h10q10 0 10 10v19q0 11 11 11",
  "M115 70h31",
  "M115 109h10q10 0 10-10V81q0-11 11-11",
];

export function BinaryDiagram() {
  return <Diagram label="The Rust runtime, server bundle and client assets are packaged into one executable.">
    <text x="10" y="35">Runtime</text><text x="10" y="74">Server bundle</text><text x="10" y="113">Client assets</text>
    <g className="diagram-lines">
      {binaryInputs.map(d => <path key={d} d={d} />)}
      <path d="M146 70h29" />
    </g>
    <g stroke="currentColor" strokeWidth="2.5" strokeDasharray="22 110">
      {binaryInputs.map(d => <path key={d} d={d} pathLength="100" opacity="0" className="diagram-cue binary-input" />)}
      <path d="M146 70h29" pathLength="100" opacity="0" className="diagram-cue binary-output" />
    </g>
    <path className="diagram-accent-line" d="m169 64 6 6-6 6"/>
    <path className="diagram-cue binary-lid" d="m187 55 38-20 38 20-38 20z" fill="#415b72" stroke="currentColor"/>
    <path d="m187 55 38 20v38l-38-21z" fill="#293d4f" stroke="currentColor"/>
    <path d="m225 75 38-20v37l-38 21z" fill="#22313e" stroke="currentColor"/>
    <path d="m197 71 6 8-6 2m10 4 8 4" stroke="currentColor" strokeWidth="2"/>
  </Diagram>;
}

export function RedirectDiagram() {
  return <Diagram wide label="A 308 redirect moves /docs/routing to /docs/routing/routes and keeps the ref=guide query.">
    <rect className="diagram-window" x="12" y="29" width="155" height="32" rx="16"/>
    <text x="89" y="50" textAnchor="middle">/docs/routing</text>
    <path className="diagram-accent-line" d="M173 45h23q12 0 12 12v18q0 12 12 12h16m-6-5 6 5-6 5"/>
    <path className="diagram-cue redirect-signal" d="M173 45h23q12 0 12 12v18q0 12 12 12h16" pathLength="100" stroke="#ffdfc8" strokeWidth="3" strokeDasharray="17 110" opacity="0" />
    <text x="221" y="56" className="diagram-accent">308</text>
    <rect className="diagram-window" x="244" y="71" width="193" height="32" rx="16"/>
    <text x="340" y="92" textAnchor="middle">/docs/routing/routes</text>
    <text x="89" y="81" textAnchor="middle">?ref=guide</text><text x="340" y="123" textAnchor="middle">?ref=guide</text>
  </Diagram>;
}
