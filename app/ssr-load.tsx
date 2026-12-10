import { useState } from "react";

const metrics = {
  completedRps: { label: "Completed requests", unit: "req/s", digits: 1 },
  p95Ms: { label: "p95 response time", unit: "ms", digits: 1 },
  cpuCores: { label: "Average CPU", unit: "cores", digits: 2 },
  peakMiB: { label: "Peak memory", unit: "MiB", digits: 1 },
  failurePct: { label: "Unsuccessful requests", unit: "%", digits: 1 },
} as const;
type Metric = keyof typeof metrics;
type Measurements = Record<Metric, number | null>;
export type SsrLoadSummary = {
  date: string;
  roundCount: number;
  seconds: number;
  summary: { targetRps: number; rustjx: Measurements; reference: Measurements }[];
};

export function SsrLoad({ date, roundCount, seconds, summary }: SsrLoadSummary) {
  const [key, setKey] = useState<Metric>("completedRps");
  const metric = metrics[key];
  const ceiling = Math.max(1, ...summary.flatMap(row =>
    [row.rustjx[key] ?? 0, row.reference[key] ?? 0]));
  function cell(value: number | null) {
    return <td>{value === null ? "No successful responses" : <>
      {value.toFixed(metric.digits)} {metric.unit}
      <span className="load-bar" aria-hidden="true" style={{ width: (100 * value / ceiling) + "%" }} />
    </>}</td>;
  }
  return <section className="benchmarks container" id="ssr-load" aria-labelledby="ssr-load-heading">
    <h2 id="ssr-load-heading">SSR under load</h2>
    <p>A city briefing with 24 stories, six sections and a meeting schedule, rendered for each request.
      Both production servers had six vCPUs available and an 8 GiB memory limit.</p>
    <label className="load-selector">Metric
      <select value={key} onChange={event => setKey(event.currentTarget.value as Metric)}>
        {Object.entries(metrics).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
      </select>
    </label>
    <div className="benchmark-scroll" role="region" tabIndex={0} aria-label="SSR load comparison">
      <table className="load-table">
        <caption>{metric.label} · median of {roundCount} runs at each rate · {date}</caption>
        <thead><tr><th scope="col">Target req/s</th><th scope="col">RustJX</th>
          <th scope="col">Similar technologies</th></tr></thead>
        <tbody>{summary.map(row => <tr key={row.targetRps}>
          <th scope="row">{row.targetRps}</th>{cell(row.rustjx[key])}{cell(row.reference[key])}
        </tr>)}</tbody>
      </table>
    </div>
    <details><summary>Test conditions and metric definitions</summary>
      <p>Each rate started with a fresh server. After warm-up, a client on two separate vCPUs scheduled
        arrivals for {seconds} seconds. The client checked the requested edition and the end of
        the HTML in each successful response. The page uses in-memory content.</p>
      <p>Throughput counts successful full responses received inside the measurement window.
        p95 includes successful responses that finished during the final drain and measures time from
        scheduled arrival through the last byte. Read it alongside the unsuccessful share, which
        includes HTTP errors, timeouts and missed requests. Each request had a three-second deadline.</p>
      <p>One CPU core represents one fully occupied vCPU on average during traffic. Peak memory is the
        server cgroup’s high-water mark from startup to the end of the traffic window, including charged
        filesystem cache.</p>
      <a className="textlink" href="/assets/ssr-load-results.json" target="_blank" rel="noopener noreferrer">View individual runs and error counts ↗</a>
    </details>
  </section>;
}
