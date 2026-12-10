import { useRef } from "react";
import report from "./benchmark-results.json";

// Native invoker attributes also open the dialog before React hydrates.
const methodCommand = { command: "show-modal", commandfor: "benchmark-method" };

const metrics = [
  ["rebuildSeconds", "Rebuild after one TSX edit", "s"],
  ["rebuildBytes", "Peak memory during rebuild", "MiB"],
  ["runtimeBytes", "Peak server memory", "MiB"],
] as const;

function format(value: number, unit: "s" | "MiB") {
  return unit === "s" ? value.toFixed(2) + " s" : (value / 1048576).toFixed(1) + " MiB";
}

function difference(value: number, baseline: number, unit: "s" | "MiB") {
  const ratio = value / baseline;
  const percent = Math.abs((ratio - 1) * 100).toFixed(1);
  if (percent === "0.0") return "Within 0.1%";
  const direction = unit === "s"
    ? (ratio > 1 ? "longer" : "shorter")
    : (ratio > 1 ? "higher" : "lower");
  return percent + "% " + direction;
}

export function Benchmarks() {
  const method = useRef<HTMLDialogElement>(null);
  const { environment, summary } = report;
  return <section className="benchmarks container" id="benchmarks" aria-labelledby="benchmark-title">
    <h2 id="benchmark-title">Performance benchmarks</h2>
    <p>We built the same two-post React blog in RustJX and Next.js. Both render HTML on each request.
      RustJX took longer to build from scratch, rebuilt faster after one edit, and used less memory while serving the blog.</p>
    <div className="benchmark-scroll" tabIndex={0} role="region" aria-label="Benchmark comparison">
      <table>
        <caption>Medians from {report.rounds.length} runs per implementation · {report.date}</caption>
        <thead><tr><th scope="col">Measurement</th><th scope="col">RustJX {environment.rustjx}</th>
          <th scope="col">Next.js {environment.referenceVersion}</th><th scope="col">RustJX difference</th></tr></thead>
        <tbody>{metrics.map(([key, title, unit]) => {
          const value = summary.rustjx[key].median;
          const baseline = summary.reference[key].median;
          return <tr key={key}><th scope="row">{title}</th>
            <td>{format(value, unit)}</td><td>{format(baseline, unit)}</td>
            <td>{difference(value, baseline, unit)}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <button className="method-trigger" type="button" aria-haspopup="dialog"
      aria-controls="benchmark-method" {...methodCommand}
      onClick={() => {
        if (!("commandForElement" in HTMLButtonElement.prototype)) method.current?.showModal();
      }}>How we measured</button>
    <dialog id="benchmark-method" ref={method} className="method-dialog"
      aria-labelledby="benchmark-method-title" onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
      <div className="method-body">
        <header>
          <h3 id="benchmark-method-title">How we measured</h3>
          <form method="dialog"><button className="method-close" aria-label="Close dialog">Close</button></form>
        </header>
        <ul className="method-specs" aria-label="Test conditions">
          <li>{report.rounds.length} runs each</li>
          <li>{environment.arch === "aarch64" ? "ARM64" : environment.arch} Linux</li>
          <li>{environment.cpus} vCPUs</li><li>{environment.memoryGiB} GiB per container</li>
        </ul>
        <p>Both apps used React {environment.react}. We alternated their run order each round.</p>
        <p><strong>Builds.</strong> Clean builds started with dependencies installed and empty build caches.
          Both ran TypeScript checks. RustJX also compiled its release executable.
          For the rebuild, we kept the caches and changed one button label.</p>
        <p><strong>Server memory.</strong> We measured peak memory from startup through warm-up and 60 requests at five per second.
          Each run used a fresh Linux cgroup that counted all processes and charged file cache.
          A separate client checked every HTML response.</p>
        <a className="textlink" href="/assets/benchmark-results.json" target="_blank" rel="noopener noreferrer">View all runs and ranges (JSON)</a>
      </div>
    </dialog>
    <div className="benchmark-actions">
      <a className="textlink" data-rustjx-link href="/benchmarks/nextjs-16-5-go">RustJX, Go and TypeScript JSON handlers</a>
      <a className="button primary" data-rustjx-link href="/benchmarks/rustjx-0-2-3">
        RustJX 0.2.3 and Next.js under load <span aria-hidden="true">→</span>
      </a>
      <a className="textlink" data-rustjx-link href="/benchmarks/dynamic-ssr">10-minute SSR benchmark</a>
      <a className="textlink" data-rustjx-link href="/benchmarks">Compare Boa and V8</a>
    </div>
  </section>;
}
