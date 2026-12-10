import results from "./ssr-renderers.json";

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export default function RendererBenchmarks() {
  const { implementations } = results;
  return <article className="container benchmarks renderer-study">
    <header>
      <time dateTime={results.date}>December 8, 2026</time>
      <h1>What does V8 change for RustJX?</h1>
      <p>We rendered the same React page with RustJX’s Boa engine, an experimental V8 renderer,
        and Next.js. With 100 requests arriving together, the single-worker V8 prototype returned
        95% of responses within 233 ms in the median run. Its highest observed working set was
        37.6 MiB, up from 29.2 MiB with Boa.</p>
      <p><a className="textlink" data-rustjx-link href="/benchmarks/dynamic-ssr">Read the ten-minute RustJX and Next.js benchmark at 64 connections →</a></p>
    </header>
    <section aria-labelledby="results-heading">
      <h2 id="results-heading">Latency, CPU and memory</h2>
      <div className="benchmark-scroll" role="region" aria-label="Renderer measurements" tabIndex={0}>
        <table>
          <caption>Five rounds on x86-64 Linux. Each container had 1.5 CPUs and 512 MiB of RAM.</caption>
          <thead><tr>{["Renderer", "Burst p95 (ms)", "Throughput (req/s)", "Serial CPU (ms/req)", "Warm RAM (MiB)", "Peak RAM (MiB)"].map(label =>
            <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{implementations.map(impl => <tr key={impl.name}>
            <th scope="row">{impl.name}</th>
            <td>{median(impl.rounds.map(r => r.p95Ms)).toFixed(1)}</td>
            <td>{median(impl.rounds.map(r => r.successfulRequestsPerSecond)).toFixed(1)}</td>
            <td>{impl.serialCpuMsPerRequest.toFixed(2)}</td><td>{impl.warmMiB.toFixed(1)}</td>
            <td>{Math.max(...impl.rounds.map(r => r.peakMiB)).toFixed(1)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>For this page, a second V8 worker brought p95 down to 131 ms and raised peak memory to
        44.2 MiB. Next.js ran with its production worker settings under the same CPU and memory limits.</p>
      <details>
        <summary>See p95 for each round</summary>
        <div className="benchmark-scroll" role="region" aria-label="Round-by-round latency" tabIndex={0}>
          <table><caption>Time from sending the request to receiving the full HTML response, in milliseconds.</caption>
            <thead><tr><th scope="col">Round</th>{implementations.map(impl =>
              <th scope="col" key={impl.name}>{impl.name}</th>)}</tr></thead>
            <tbody>{implementations[0].rounds.map((run, i) => <tr key={run.round}>
              <th scope="row">{run.round}</th>{implementations.map(impl =>
                <td key={impl.name}>{impl.rounds[i].p95Ms.toFixed(1)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </details>
    </section>
    <section aria-labelledby="runtime-heading">
      <h2 id="runtime-heading">Where the time went</h2>
      <p>Once a render slot was available, the Boa baseline took 104 ms per request on average, including 58 ms
        to parse the server bundle, 24 ms to compile it and 19 ms to render the React tree.</p>
      <p>RustJX normally gives each request fresh JavaScript module state. The V8 prototype took a
        snapshot of React and the application after initialization. Each worker restored a fresh
        context from that snapshot for each request. The Rust router, React components and HTML
        wrapper stayed the same. In a separate check, both a global variable and a closure counter
        started fresh in each restored context.</p>
    </section>
    <section aria-labelledby="method-heading">
      <h2 id="method-heading">How we ran the test</h2>
      <p>The dynamic route produced 24 stories in six sections and a meeting schedule. Each round
        used new route parameters. After 20 warm-up requests, the client sent 100 requests on
        pre-opened connections alongside eight background requests at two per second. Every server
        returned HTTP 200 for all 500 burst requests and all 40 background requests. The main HTML
        content matched across all four configurations.</p>
      <p>We rotated the run order on the same pair of CPU cores. The load generator ran on another
        core. Next.js 16.4.6 ran on Node.js 22.23.5 with a force-dynamic route. RustJX embedded
        V8 10.2 in the prototype. Both applications rendered HTML for each request.</p>
      <p>The table reports the median of the five burst p95 values and throughputs. Serial CPU
        time comes from a separate 100-request run over one connection. Warm RAM was sampled after
        20 serial warm-up requests. Peak RAM is the highest Docker working set sampled every 10 ms
        during a burst, with inactive file cache subtracted. These short runs measure warmed servers
        on one route. Long-running memory use and cold starts need separate tests.</p>
      <a className="textlink" href="/assets/ssr-renderers.json" target="_blank" rel="noopener noreferrer">View measurements for all five rounds (JSON) ↗</a>
    </section>
  </article>;
}
