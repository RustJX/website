import results from "../../../content/json-handlers/results.json";
import historical from "../../../content/json-handlers/historical.json";

const levels = [1, 16, 64];
const sourcePath = "/assets/json-handlers/";
const rowsAt = (level: number) => results.rows.filter(row => row.connections === level);
const integer = (value: number) => value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

function HandlerChart({ metric }: { metric: "p99ms" | "requestsPerSecond" }) {
  const latency = metric === "p99ms";
  const maximum = latency ? 25 : 60000;
  return <figure className="handler-chart">
    <figcaption>{latency ? "p99 latency (ms) · lower is better" : "Throughput (requests/s) · higher is better"}</figcaption>
    <div className="handler-axis" aria-hidden="true"><span>0</span><span>{latency ? "25 ms" : "60,000 req/s"}</span></div>
    {levels.map(level => <div className="handler-group" key={level}>
      <strong>{level} {level === 1 ? "connection" : "connections"}</strong>
      {rowsAt(level).map(row => <div className="handler-series" key={row.handler} data-handler={row.handler}>
        <span>{row.handler}</span>
        <div className="handler-track" aria-hidden="true">
          <i style={{ width: (100 * row[metric] / maximum) + "%" }} />
        </div>
        <span>{latency ? row.p99ms.toFixed(2) : integer(row.requestsPerSecond)}</span>
      </div>)}
    </div>)}
  </figure>;
}

function Measurements() {
  const columns = ["Handler", "Connections", "p99 (ms)", "p95 (ms)", "Requests/s", "Successful requests", "Errors", "Median RAM (MiB, % of limit)", "Observed peak RAM (MiB, % of limit)"];
  return <div className="benchmark-scroll" tabIndex={0} role="region" aria-label="JSON handler measurements">
    <table><caption>Three rounds per handler at each connection count. Each server had a 2 GiB memory limit.</caption>
      <thead><tr>{columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      {levels.map(level => <tbody key={level}>{rowsAt(level).map(row =>
        <tr key={row.handler} data-handler={row.handler}><th scope="row">{row.handler}</th><td>{level}</td>
          <td>{row.p99ms.toFixed(2)}</td><td>{row.p95ms.toFixed(2)}</td><td>{integer(row.requestsPerSecond)}</td>
          <td>{integer(row.successful)}</td><td>{row.errors}</td><td>{row.medianMiB.toFixed(1)} ({row.medianPercent.toFixed(1)}%)</td>
          <td>{row.peakMiB.toFixed(1)} ({row.peakPercent.toFixed(1)}%)</td></tr>
      )}</tbody>)}
    </table>
  </div>;
}

const sources = [
  ["results.json", "Full results"], ["chart-data.json", "Chart data"], ["rounds.json", "Individual rounds"],
  ["memory.json", "Memory samples"], ["preflight.json", "Response checks"], ["environment.txt", "Runtime settings"],
  ["REPRODUCE.md", "Reproduction commands"], ["bench.cjs", "HTTP client"], ["fixture/route.rs", "Rust handler"],
  ["fixture/route.go", "Go handler"], ["fixture/route.ts", "TypeScript handler"],
];

export default function JsonHandlerBenchmark() {
  return <article className="container benchmarks renderer-study">
    <header>
      <time dateTime="2026-12-09">December 9, 2026</time>
      <h1>JSON handlers in RustJX and Next.js</h1>
      <p>At 64 concurrent connections, RustJX 0.2.3 served 52,525 requests per second with a p99 of 2.37 ms.
        For the same JSON response, the experimental Go handler in Next.js 16.5.1 served 11,645 requests per
        second at 9.32 ms p99. Its TypeScript counterpart served 5,338 at 21.38 ms.</p>
    </header>
    <section>
      <h2>Latency and throughput under load</h2>
      <p>Each handler read a fresh eight-digit request ID, summed 32 values and returned the ID and
        sum as JSON. The client timed the full response. A p99 of 2.37 ms means that 99% of measured
        requests finished within 2.37 ms.</p>
      <div className="handler-charts"><HandlerChart metric="p99ms" /><HandlerChart metric="requestsPerSecond" /></div>
    </section>
    <section>
      <h2>Results by handler</h2>
      <p>Across {results.order.length} measurement windows, the client validated <strong>{integer(results.rows.reduce((sum, row) => sum + row.successful, 0))} successful responses</strong> and recorded zero errors.</p>
      <Measurements />
      <p>Go and TypeScript shared the Next.js container. Their RAM figures include every process serving the
        site during each handler’s window. RustJX memory covers its entire site container. Both servers stayed
        up throughout the run. The median and observed peak exclude the first two seconds of each window.</p>
    </section>
    <section>
      <h2>How the three handlers were tested</h2>
      <p>Two freshly started Inkspect site builds ran on one internal ARM64 Docker network.
        Next.js 16.5.1 used standalone Turbopack output, Go 1.27.5 and <code>experimental.goRoutes</code>.
        RustJX 0.2.3 used Rust 1.99.1 and the Cargo release profile. Its API endpoint went through the
        site’s normal HTTP middleware. Both servers had cores 0 and 1 and 2 GiB of RAM. The Node.js client
        had cores 4 and 5 and 1 GiB. It sent traffic to one handler at a time.</p>
      <p>Before timing, the client compared the response bytes for five fixed IDs across all three handlers,
        including IDs with leading zeros. During the run it checked every response’s HTTP status, exact JSON
        body, content type, cache policy and handler identity. Each HTTP/1.1 keep-alive connection waited for
        the full uncompressed body before issuing its next request.</p>
      <p>Each handler warmed up for four seconds at eight connections, then one second at the target load
        before each 10-second window. At each load level, each handler ran first, second and third once.
        Percentiles use nearest rank across successful requests pooled from three rounds. Throughput divides
        successes by total elapsed time, including time to finish outstanding requests.</p>
      <nav className="benchmark-actions" aria-label="Benchmark data and source">
        {sources.map(([file, label]) => <a className="textlink" href={sourcePath + file} key={file} target="_blank" rel="noopener noreferrer">{label}</a>)}
        <a className="textlink" href="https://nextjs.org/blog/next-16-5#go-route-handlers" target="_blank" rel="noopener noreferrer">Next.js 16.5 release notes</a>
      </nav>
    </section>
    <section>
      <h2>Earlier HTML measurements</h2>
      <p>An earlier Docker run measured RustJX 0.2.3 serving prerendered HTML and rendering a React table
        on each request. These page workloads were measured separately from the JSON endpoints above.</p>
      <div className="benchmark-scroll" tabIndex={0} role="region" aria-label="Historical RustJX HTML measurements">
        <table><caption>RustJX 0.2.3 at 64 connections in the earlier HTML benchmark.</caption>
          <thead><tr><th scope="col">Workload</th><th scope="col">p99 (ms)</th><th scope="col">p95 (ms)</th><th scope="col">Requests/s</th></tr></thead>
          <tbody>{([["Six prerendered site URLs", historical.site], ["Request-dependent React SSR", historical.ssr]] as const)
            .map(([label, row]) => <tr key={label}><th scope="row">{label}</th><td>{row.p99ms.toFixed(2)}</td>
              <td>{row.p95ms.toFixed(2)}</td><td>{integer(row.requestsPerSecond)}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="benchmark-actions">
        <a className="textlink" data-rustjx-link href="/benchmarks/rustjx-0-2-3">Read the earlier Docker benchmark</a>
        <a className="textlink" href={sourcePath + "historical.json"} target="_blank" rel="noopener noreferrer">Historical HTML data</a>
        <a className="textlink" href="/assets/nextjs-16-5-go/results.json" target="_blank" rel="noopener noreferrer">Earlier Next.js 16.5.1 timing results</a>
      </div>
    </section>
  </article>;
}
