const routes = [
  ["/", "334.36", "549.36"],
  ["/pricing", "332.54", "549.31"],
  ["/tr-TR/pricing", "334.67", "549.72"],
  ["/docs", "333.15", "549.60"],
  ["/blog/a-diff-is-only-half-the-story", "331.22", "549.54"],
  ["/tr-TR", "334.32", "549.62"],
];

export default function DynamicSsrBenchmark() {
  return <article className="container benchmarks renderer-study">
    <header>
      <time dateTime="2026-12-09">December 9, 2026</time>
      <h1>Ten minutes of dynamic SSR at 64 connections</h1>
      <p>We served six Inkspect pages with a single RustJX V8 worker and with Next.js 16.4.6.
        Over ten minutes, 95% of RustJX responses arrived in full within 333.40 ms.
        Next.js took 549.55 ms at the same percentile. RustJX had a lower p95 in every
        one-minute window and on all six routes.</p>
    </header>
    <section aria-labelledby="results-heading">
      <h2 id="results-heading">Latency and memory under sustained load</h2>
      <div className="benchmark-scroll" role="region" aria-label="Ten-minute results" tabIndex={0}>
        <table>
          <caption>One ten-minute run per application on ARM64 Linux</caption>
          <thead><tr><th scope="col">Measurement</th><th scope="col">RustJX snapshot worker</th><th scope="col">Next.js</th></tr></thead>
          <tbody>{[
            ["Full-response p95", "333.40 ms", "549.55 ms"],
            ["Median working set", "96.6 MiB", "211.4 MiB"],
            ["Highest observed working set", "100.2 MiB", "230.2 MiB"],
            ["Requests per second", "203.5", "128.4"],
            ["Successful requests", "122,149", "77,056"],
            ["Request errors", "0", "0"],
          ].map(([metric, rust, next]) => <tr key={metric}><th scope="row">{metric}</th><td>{rust}</td><td>{next}</td></tr>)}</tbody>
        </table>
      </div>
      <p>RustJX used 54.3% less median container memory and had a 39.3% lower p95 in this run.
        Its median working set rose from 94.17 MiB in the first two minutes to 98.96 MiB
        in the last two. From minute six onward, its one-minute medians stayed between
        98.5 and 99.1 MiB. Next.js went from about 214 MiB to 212 MiB across the same windows.</p>
      <figure style={{ marginInline: 0 }}>
        <img src="/assets/dynamic-ssr.png" width={1140} height={735} style={{ width: "100%", height: "auto" }}
          alt="RustJX memory rises by about 5 MiB and settles near 99 MiB. Next.js stays above 200 MiB on a minute-median basis. RustJX has lower p95 in every minute." />
        <figcaption>Container working set sampled each second, and full-response p95 for each minute.</figcaption>
      </figure>
    </section>
    <section aria-labelledby="routes-heading">
      <h2 id="routes-heading">Full-response p95 by route</h2>
      <div className="benchmark-scroll" role="region" aria-label="Route latency" tabIndex={0}>
        <table>
          <caption>Each URL was requested equally often in rotation.</caption>
          <thead><tr><th scope="col">URL</th><th scope="col">RustJX (ms)</th><th scope="col">Next.js (ms)</th></tr></thead>
          <tbody>{routes.map(([path, rust, next]) => <tr key={path}><th scope="row"><code>{path}</code></th><td>{rust}</td><td>{next}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
    <section aria-labelledby="method-heading">
      <h2 id="method-heading">What we measured</h2>
      <p>Both apps rendered the same English and Turkish pages on demand. The RustJX build used
        the <a href="https://github.com/RustJX/rustjx/pull/7" target="_blank" rel="noopener noreferrer">snapshot worker patch on top of 0.2.1</a>.
        It initializes the server bundle once and restores a fresh JavaScript context for each
        HTML request. The worker used a 48 MiB V8 young-generation limit.</p>
      <p>Each app ran in a fresh container on the same two CPU cores with a 2 GiB memory limit.
        We ran RustJX first, then Next.js. After 20 seconds of warm-up, 64 HTTP/1.1 keep-alive
        clients on two separate cores sent another request as soon as the previous response finished.
        We measured ten minutes per app and let the last requests finish.</p>
      <p>Timing included the last byte of uncompressed HTML. The six routes averaged 76.2 KiB per
        RustJX response and 136.2 KiB per Next.js response, so transfer size also contributes to
        the latency difference. We checked the status, HTML type and expected size on every response,
        and verified that render counters advanced before and after each run.</p>
      <p>We recorded the container working set from Docker Stats once per second. Each minute’s p95
        used the requests that started in that minute. The overall p95 used all successful requests.</p>
      <a className="textlink" href="/assets/dynamic-ssr.json">Download per-second memory samples and latency results (JSON)</a>
    </section>
  </article>;
}
