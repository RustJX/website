const trafficColumns = ["Connections", "Server", "p95 (ms)", "Requests/s", "Median RAM (MiB)", "Peak RAM (MiB)"];

function Results({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return <div className="benchmark-scroll" role="region" aria-label={caption} tabIndex={0}>
    <table>
      <caption>{caption}</caption>
      <thead><tr>{columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{rows.map(([connections, ...cells]) => <tr key={connections + cells[0]}>
        <th scope="row">{connections}</th>{cells.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

export default function DockerBenchmark() {
  return <article className="container benchmarks renderer-study">
    <header>
      <time dateTime="2026-12-09">December 9, 2026</time>
      <h1>RustJX 0.2.3 and Next.js 16.4.6 under load</h1>
      <p>At 64 concurrent connections, RustJX served 95% of requests for six prerendered Inkspect pages
        within 4.88 ms. Next.js took 61.41 ms. On a route where both servers rendered a React table
        for each request, full-response p95 was 45.98 ms for RustJX and 82.25 ms for Next.js.</p>
    </header>
    <section>
      <h2>Serving six prerendered pages</h2>
      <p>The client cycled evenly through the home page, pricing, docs, a blog post, and the Turkish
        home and pricing pages. The Next.js production build listed all six as static.
        For RustJX, we verified that the SHA-256 digest of each response matched its file among the
        731 HTML documents generated before the test.</p>
      <Results caption="Prerendered Inkspect pages" columns={trafficColumns} rows={[
        ["1", "Next.js", "1.22", "1,215.2", "127.5", "130.2"],
        ["1", "RustJX", "0.14", "8,328.9", "9.0", "9.5"],
        ["16", "Next.js", "22.03", "1,224.9", "128.3", "133.0"],
        ["16", "RustJX", "1.41", "23,187.2", "14.3", "14.6"],
        ["64", "Next.js", "61.41", "1,205.3", "128.1", "135.0"],
        ["64", "RustJX", "4.88", "20,401.6", "37.0", "39.2"],
      ]} />
    </section>
    <section>
      <h2>Rendering a different table on every request</h2>
      <p>The client sent a fresh ID in the request header on every call to <code>/bench/live</code>.
        Both servers passed it to the same React component, which computed 32 rows in memory.
        For three IDs checked before the run, the entire <code>&lt;main&gt;</code> HTML matched byte for byte.
        Under load, the client checked the status, ID, calculated total and <code>no-store</code> header on every response.</p>
      <Results caption="Per-request SSR on /bench/live" columns={trafficColumns} rows={[
        ["1", "Next.js", "1.70", "921.7", "130.0", "131.6"],
        ["1", "RustJX", "0.91", "1,323.2", "49.5", "49.9"],
        ["16", "Next.js", "22.97", "992.3", "118.7", "119.0"],
        ["16", "RustJX", "12.00", "1,522.7", "51.0", "51.2"],
        ["64", "Next.js", "82.25", "951.1", "136.4", "136.8"],
        ["64", "RustJX", "45.98", "1,526.3", "53.5", "54.1"],
      ]} />
      <p>For the first ID, the complete HTML response was 14,067 bytes from Next.js and 2,258 bytes from
        RustJX. Timing continued until the client received the last byte, so the difference in response
        size contributes to p95. This route used no database or external API.</p>
    </section>
    <section>
      <h2>Rendering the six site pages on demand</h2>
      <p>We disabled prerendered HTML on the same RustJX 0.2.3 binary and kept its default V8 snapshot
        settings. That let us repeat the six-page workload from the earlier 0.2.2 test.</p>
      <Results caption="Earlier 0.2.2 runs and the current 0.2.3 on-demand run"
        columns={["Connections", "0.2.2 default p95 (ms)", "0.2.2 snapshot p95 (ms)", "0.2.3 p95 (ms)", "0.2.3 requests/s", "0.2.3 median RAM (MiB)", "0.2.3 peak RAM (MiB)"]}
        rows={[
          ["1", "21.83", "9.45", "3.87", "347.8", "91.2", "92.2"],
          ["16", "313.53", "106.58", "46.89", "378.7", "92.6", "93.5"],
          ["64", "1,243.50", "396.50", "186.93", "379.8", "96.8", "97.7"],
        ]} />
      <p>At 64 connections, RustJX 0.2.3 took 186.93 ms at p95. The earlier 0.2.2 run recorded
        1,243.50 ms with its defaults and 396.50 ms with snapshots. The Next.js static control also
        moved from 144.58 ms to 61.41 ms across the two runs, so the comparison cannot isolate
        the effect of the RustJX version change.</p>
    </section>
    <section>
      <h2>How we measured latency and RAM</h2>
      <p>Each server ran on the same two CPU cores with 2 GiB of RAM in Docker on ARM64 Linux.
        The client ran on two separate cores and loaded one server at a time. Each HTTP/1.1 keep-alive
        connection sent its next request after receiving the full uncompressed HTML response.</p>
      <p>After warm-up, we pooled successful requests from three 10-second rounds at each connection
        count and took the 95th percentile. We measured RAM under a separate 15-second load at each
        level, discarding the first two seconds of Docker working-set samples. Peak RAM is the
        highest observed sample. Across all timing and memory passes, the client recorded
        <strong> 2,864,388 requests and zero errors</strong>.</p>
      <a className="textlink" href="/assets/rustjx-0-2-3-measurements.zip" target="_blank" rel="noopener noreferrer">Download timing, memory samples and HTML checks (ZIP of JSON files)</a>
    </section>
  </article>;
}
