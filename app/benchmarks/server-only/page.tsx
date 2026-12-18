const sequential = [
  ["RC.1", "16,857", "563.6", "115.63", "73.7"],
  ["RC.2", "16,264", "525.5", "113.18", "75.8"],
  ["RC.2 server-only", "15,160", "535.9", "127.08", "75.5"],
];

const concurrent = [
  ["RC.1", "25,590", "412.6", "151.84", "70.6"],
  ["RC.2", "25,557", "407.0", "151.45", "72.2"],
  ["RC.2 server-only", "25,778", "411.4", "149.04", "71.8"],
];

function Results({ caption, rows }: { caption: string; rows: string[][] }) {
  return <div className="benchmark-scroll" role="region" tabIndex={0} aria-label={caption}>
    <table>
      <caption>{caption}</caption>
      <thead><tr>
        <th scope="col">Page</th><th scope="col">HTTP 200</th><th scope="col">Requests/s</th>
        <th scope="col">p95 (ms)</th><th scope="col">Peak RSS (MiB)</th>
      </tr></thead>
      <tbody>{rows.map(([name, count, rate, latency, memory]) => <tr key={name}>
        <th scope="row">{name}</th><td>{count}</td><td>{rate}</td><td>{latency}</td><td>{memory}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export default function ServerOnlyBenchmark() {
  return <article className="container benchmarks renderer-study">
    <header>
      <time dateTime="2026-12-18">December 18, 2026</time>
      <h1>Hydrated and server-only pages in RustJX 0.3.1 RC.2</h1>
      <p>For a table of 100 orders, <code>page.server_only()</code> cut the HTML response from
        18,532 to 9,919 bytes. That saved <strong>46.5%</strong> on each document while keeping
        the same visible rows and totals.</p>
    </header>
    <section>
      <h2>Where did the 8,613 bytes go?</h2>
      <p>By default, RustJX sends the rendered table, a copy of the order data for React and a
        script tag for hydration. This read-only page needs only the rendered table. In RC.2,
        we changed one line in the loader to skip the embedded props and the script tag.</p>
      <pre><code>{'page.server_only().render(orders, Metadata::title("Orders")).await'}</code></pre>
      <p>We measured uncompressed HTML. The figures exclude separate script and stylesheet downloads.
        A table with interactive filters or buttons would still need client-side code.</p>
    </section>
    <section>
      <h2>Did the default page slow down?</h2>
      <p>We first ran one server at a time, rotating the starting order. The hydrated RC.2 page
        handled 6.8% fewer requests per second at the median than RC.1. Its p95 latency was
        slightly lower. One RC.2 process reached 98 MiB of resident memory.</p>
      <Results rows={sequential} caption="One server at a time · three 10-second runs per page" />
      <p>Load on the host varied between runs. To compare the pages under the same conditions,
        we ran all three servers at once with 50 connections each and rotated ports between rounds.</p>
      <Results rows={concurrent} caption="Three servers together · three 20-second runs per page" />
      <p>Across the simultaneous runs, RC.2 served 33 fewer requests than RC.1, a difference of
        0.13%. The earlier gap and the 98 MiB peak did not recur. The smaller HTML response was
        consistent. We saw no consistent throughput advantage from skipping hydration.</p>
    </section>
    <section>
      <h2>How we measured</h2>
      <p>We used the published 0.3.1-rc.1 and 0.3.1-rc.2 packages in optimized builds on macOS
        with one default V8 worker. Each run started a fresh server. Each request generated 100
        orders and a timestamp. Before each run we checked that the timestamp changed and that the
        contents of <code>&lt;main&gt;</code> matched after removing the timestamp and React comments.</p>
      <p>Autocannon 9.0.0 sent requests over loopback with 50 connections per server and one
        outstanding request per connection. All 125,206 timed responses returned HTTP 200 with
        zero errors or timeouts. The tables total successful responses and report the median
        of three per-run rates, p95 latencies and peak resident memory readings.</p>
      <p>Compare rows within each table. The two setups place different loads on the machine.
        These short runs cannot predict production latency or long-term memory use.</p>
      <nav className="benchmark-actions" aria-label="Benchmark data and related pages">
        <a className="textlink" href="/assets/server-only/runs.json" target="_blank" rel="noopener noreferrer">All 18 runs (JSON)</a>
        <a className="textlink" href="/changelog#v0.3.1-rc.2">RC.2 release notes</a>
        <a className="textlink" data-rustjx-link href="/benchmarks/all">All benchmarks</a>
      </nav>
    </section>
  </article>;
}
