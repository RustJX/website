import report from "./benchmark-results.json";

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
  const { environment, summary } = report;
  return <section className="benchmarks container" id="benchmarks" aria-labelledby="benchmark-title">
    <h2 id="benchmark-title">Performance benchmarks</h2>
    <p>Production builds and server memory for a small React blog with two articles and a favorite button.
      Both implementations render the same pages on each request.</p>
    <div className="benchmark-scroll" tabIndex={0} role="region" aria-label="Benchmark comparison">
      <table>
        <caption>Medians from {report.rounds.length} runs per implementation · {report.date}</caption>
        <thead><tr><th scope="col">Measurement</th><th scope="col">RustJX</th>
          <th scope="col">Similar technologies</th><th scope="col">RustJX difference</th></tr></thead>
        <tbody>{metrics.map(([key, title, unit]) => {
          const value = summary.rustjx[key].median;
          const baseline = summary.reference[key].median;
          return <tr key={key}><th scope="row">{title}</th>
            <td>{format(value, unit)}</td><td>{format(baseline, unit)}</td>
            <td>{difference(value, baseline, unit)}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <details><summary>How we measured</summary>
      <p>RustJX {environment.rustjx} and one React SSR framework (v{environment.referenceVersion}) used
        React {environment.react} on Linux {environment.arch}, with {environment.cpus} vCPUs and
        {" "}{environment.memoryGiB} GiB per container. Run order alternated between rounds.</p>
      <p>Clean builds started with dependencies installed and empty build caches. Both builds included
        TypeScript checks. RustJX also compiled its release executable. Rebuilds retained the preceding
        build and changed one button label.</p>
      <p>Peak memory covers all processes and charged file cache in a fresh Linux cgroup. Server memory
        spans startup, warm-up and 60 requests at five per second. A separate client checked the HTML
        for each response.</p>
      <a className="textlink" href="/assets/benchmark-results.json">View individual runs and ranges ↗</a>
    </details>
  </section>;
}
