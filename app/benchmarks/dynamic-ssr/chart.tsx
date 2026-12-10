import report from "../../../content/dynamic-ssr.json";

// Lines are drawn in SVG with a stretched viewBox (x = seconds, y = value) and
// non-scaling strokes; axis labels are HTML so they stay sharp and readable at any width.
const SECONDS = report.conditions.durationSecondsPerApp;
const SERIES = [
  { key: "rust", label: "RustJX · one V8 worker" },
  { key: "next", label: "Next.js 16.4.6" },
] as const;

type Panel = {
  title: string;
  unit: string;
  max: number;
  ticks: number[];
  points: (app: "rust" | "next") => [number, number][];
  dots?: boolean;
};

const panels: Panel[] = [
  {
    title: "Container working set, sampled each second",
    unit: "MiB",
    max: 250,
    ticks: [0, 50, 100, 150, 200, 250],
    points: app => report.apps[app].workingSetBySecondMiB as [number, number][],
  },
  {
    title: "Full-response p95, one-minute windows",
    unit: "ms",
    max: 700,
    ticks: [0, 200, 400, 600],
    points: app => report.apps[app].minutes.map(m => [(m.minute - .5) * 60, m.p95] as [number, number]),
    dots: true,
  },
];

const minutes = Array.from({ length: SECONDS / 60 + 1 }, (_, i) => i);

function path(points: [number, number][], max: number) {
  return points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${(max - y).toFixed(2)}`).join("");
}

function ChartPanel({ panel }: { panel: Panel }) {
  return <div className="ssr-panel">
    <p className="ssr-panel-title">{panel.title} <span>({panel.unit})</span></p>
    <div className="ssr-plot">
      {panel.ticks.map(tick => <span key={tick} className="ssr-tick" style={{ bottom: `${tick / panel.max * 100}%` }}>{tick}</span>)}
      <svg viewBox={`0 0 ${SECONDS} ${panel.max}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {panel.ticks.map(tick => <line key={tick} className="ssr-grid" x1="0" x2={SECONDS} y1={panel.max - tick} y2={panel.max - tick} />)}
        {SERIES.map(({ key }) => {
          const points = panel.points(key);
          return <g key={key} data-series={key}>
            <path className="ssr-line" d={path(points, panel.max)} />
            {panel.dots && <path className="ssr-dot" d={points.map(([x, y]) => `M${x} ${panel.max - y}h0`).join("")} />}
          </g>;
        })}
      </svg>
    </div>
    <div className="ssr-xaxis" aria-hidden="true">
      {minutes.map(minute => <span key={minute} style={{ left: `${minute / minutes[minutes.length - 1] * 100}%` }}>{minute}</span>)}
      <span className="ssr-xunit">min</span>
    </div>
  </div>;
}

export function DynamicSsrChart() {
  const rust = report.apps.rust.memory, next = report.apps.next.memory;
  return <figure className="ssr-chart">
    <ul className="ssr-legend">
      {SERIES.map(({ key, label }) => <li key={key} data-series={key}>{label}</li>)}
    </ul>
    <div role="img" aria-label={`Container working set sampled each second, and full-response p95 for each one-minute window. Over ten minutes, RustJX memory rises from ${rust.firstTwoMiB} to ${rust.lastTwoMiB} MiB and settles near 99 MiB, while Next.js stays above 200 MiB (median ${next.medianMiB} MiB). RustJX has a lower p95 in all ${report.comparison.minutesWithLowerRustP95} one-minute windows.`}>
      {panels.map(panel => <ChartPanel key={panel.title} panel={panel} />)}
    </div>
    <figcaption>Same six routes, {report.conditions.connections} concurrent connections, one ten-minute run per application.</figcaption>
  </figure>;
}
