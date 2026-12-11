import report from "../../../content/auth-db/results.json";

const integer = (value: number) => Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const decimal = (value: number) => value.toFixed(1);
const label = (mode: string, pool: number) => mode === "baseline"
  ? "Dynamic page" : mode === "auth" ? "Signed-cookie auth" : `Auth + PostgreSQL · pool ${pool}`;
const scenarios = report.rows.filter(row => row.app === "rustjx");
const paired = scenarios.map(rust => ({
  rust,
  next: report.rows.find(row => row.app === "nextjs" && row.mode === rust.mode && row.poolSize === rust.poolSize && row.connections === rust.connections)!,
}));
const databasePair = paired.find(pair => pair.rust.mode === "database" && pair.rust.poolSize === 5)!;
const baselinePair = paired.find(pair => pair.rust.mode === "baseline")!;

export default function AuthDatabaseBenchmark() {
  return <article className="container benchmarks renderer-study">
    <header>
      <time dateTime="2026-12-11">December 11, 2026</time>
      <h1>Auth, PostgreSQL pools and server memory</h1>
      <p>At {databasePair.rust.connections} concurrent connections, a private React page with signed-cookie
        authentication and a five-connection PostgreSQL pool used {decimal(databasePair.rust.loadedMiB)} MiB
        of median application memory in RustJX {report.environment.rustjx} and {decimal(databasePair.next.loadedMiB)} MiB
        in Next.js {report.environment.nextjs}. PostgreSQL ran in a separate container.</p>
    </header>
    <section>
      <h2>How much does auth and a database pool add?</h2>
      <p>The same page with in-memory data used {decimal(baselinePair.rust.loadedMiB)} MiB in RustJX
        and {decimal(baselinePair.next.loadedMiB)} MiB in Next.js. Each authenticated request verified a signed
        session cookie. The database profile also checked out one connection, read the user’s name and ten
        private notes in two parameterized queries, then returned the connection before rendering.
        All profiles used the same builds and dependencies. The baseline kept middleware registered while
        skipping cookie verification and database pool creation.</p>
      <div className="benchmark-scroll" tabIndex={0} role="region" aria-label="Application memory with auth and database pools">
        <table>
          <caption>Application working-set memory in MiB · median of {report.rounds} rounds · {report.seconds} timed seconds per round</caption>
          <thead><tr><th scope="col">Workload</th><th scope="col">Connections</th><th scope="col">RustJX idle</th><th scope="col">RustJX loaded</th><th scope="col">RustJX observed peak</th><th scope="col">Next.js idle</th><th scope="col">Next.js loaded</th><th scope="col">Next.js observed peak</th></tr></thead>
          <tbody>{paired.map(({ rust, next }) => <tr key={`${rust.mode}-${rust.poolSize}-${rust.connections}`}>
            <th scope="row">{label(rust.mode, rust.poolSize)}</th><td>{rust.connections}</td>
            <td>{decimal(rust.idleMiB)}</td><td>{decimal(rust.loadedMiB)}</td><td>{decimal(rust.observedPeakMiB)}</td>
            <td>{decimal(next.idleMiB)}</td><td>{decimal(next.loadedMiB)}</td><td>{decimal(next.observedPeakMiB)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>The original small-blog result used a lower request rate and measured startup-to-load cgroup peak.
        This run uses a user-specific notes page and reports working-set memory under sustained concurrency.
        Its dynamic-page baseline gives the comparison for the auth and pool additions.</p>
      <p>In the post-load idle samples, the five-connection authenticated application used
        {" "}{decimal(databasePair.rust.postIdleMiB)} MiB in RustJX and {decimal(databasePair.next.postIdleMiB)} MiB
        in Next.js. The raw download includes every memory sample and each round’s range.</p>
      <p>Next.js working-set memory rose during the database windows. The tables record this footprint
        with Node’s default garbage collection settings. In an additional five-connection diagnostic,
        used JavaScript heap measured 578.3 MiB after load and 33.1 MiB after manual collection.
        Process RSS after collection was 891.7 MiB. The download includes this diagnostic and its commands.</p>
    </section>
    <section>
      <h2>Throughput and full-response latency</h2>
      <p>The client validated {integer(report.rows.reduce((total, row) => total + row.successful, 0))} timed
        responses across {report.rows.length * report.rounds} fresh application containers, with zero errors.</p>
      <div className="benchmark-scroll" tabIndex={0} role="region" aria-label="Authenticated page throughput and latency">
        <table>
          <caption>Same React component, 100 rotating users and a unique request ID in every response</caption>
          <thead><tr><th scope="col">Workload</th><th scope="col">Connections</th><th scope="col">RustJX req/s</th><th scope="col">RustJX p95</th><th scope="col">Next.js req/s</th><th scope="col">Next.js p95</th><th scope="col">Errors</th></tr></thead>
          <tbody>{paired.map(({ rust, next }) => <tr key={`${rust.mode}-${rust.poolSize}-${rust.connections}`}>
            <th scope="row">{label(rust.mode, rust.poolSize)}</th><td>{rust.connections}</td>
            <td>{integer(rust.requestsPerSecond)}</td><td>{rust.p95ms.toFixed(2)} ms</td>
            <td>{integer(next.requestsPerSecond)}</td><td>{next.p95ms.toFixed(2)} ms</td>
            <td>{rust.errors + next.errors}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>The client consumed each complete uncompressed HTML response and checked the user ID, request ID,
        user name and all ten notes. Timing ended after the last byte arrived. Each HTTP/1.1 keep-alive
        connection waited for its response before issuing another request. Requests still in flight at the
        end of the window drained before throughput was calculated.</p>
    </section>
    <section>
      <h2>PostgreSQL memory</h2>
      <div className="benchmark-scroll" tabIndex={0} role="region" aria-label="Separate PostgreSQL container memory">
        <table>
          <caption>Database working-set memory in MiB, measured during each application’s load window</caption>
          <thead><tr><th scope="col">Pool size</th><th scope="col">HTTP connections</th><th scope="col">With RustJX</th><th scope="col">With Next.js</th></tr></thead>
          <tbody>{paired.filter(pair => pair.rust.mode === "database").map(({ rust, next }) => <tr key={`${rust.poolSize}-${rust.connections}`}>
            <th scope="row">{rust.poolSize}</th><td>{rust.connections}</td><td>{decimal(rust.databaseMiB!)}</td><td>{decimal(next.databaseMiB!)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>Each pool opened its full configured number of connections before measurement and kept them open.
        PostgreSQL session counts were checked before and after traffic. The database figures include its
        server processes, connection backends, shared buffers and charged data-directory pages.</p>
    </section>
    <section>
      <h2>Method and scope</h2>
      <p>RustJX used a Cargo release build of the included 0.2.3 engine source snapshot.
        Both production builds ran sequentially on one ARM64 Docker VM. Each fresh application container had
        CPUs 0–1, 2 GiB of RAM and swap disabled. PostgreSQL had CPUs 2–3 and 1 GiB, the client had CPUs 4–5,
        and observers had CPUs 6–7. The internal network exposed no host ports. Application and profile order
        reversed in the second round.</p>
      <p>RustJX used Axum middleware, HMAC-SHA256, deadpool-postgres and tokio-postgres. Next.js used its
        Node.js proxy middleware, Node crypto and pg. The same signed-cookie format and expiry check ran
        in both. Automated checks covered missing, expired and forged cookies, a spoofed identity header,
        and a query parameter that disagreed with the authenticated user.</p>
      <p>PostgreSQL 17 started fresh for each database condition with 100 users, 2,000 notes, an index on
        user and note IDs, a tmpfs data directory, 32 MiB shared buffers and 64 maximum connections. After
        response validation and idle sampling, each client warmed up for five seconds at up to eight
        connections. The configured concurrency then ran for {report.seconds} seconds.</p>
      <p>Separate observer containers sampled cgroup memory every 250 ms. Loaded samples excluded the
        first two timed seconds. Working set is memory.current minus inactive_file. Each displayed memory
        value is the median of per-round medians. Observed peak is the largest loaded working-set sample.
        Raw reports also include anonymous memory, startup-to-load cgroup peak and post-load idle memory.</p>
      <p>This workload covers authenticated reads with an existing signed cookie. Password hashing, sign-up,
        OAuth, session revocation, writes, database failures and external services require their own
        measurements. These short repeated windows show the behavior of this fixture at the tested load.</p>
      <nav className="benchmark-actions" aria-label="Benchmark data and source">
        <a className="textlink" href="/assets/auth-db/results.json" target="_blank" rel="noopener noreferrer">Results and environment</a>
        <a className="textlink" href="/assets/auth-db/measurements.zip" target="_blank" rel="noopener noreferrer">Fixtures, protocol and raw measurements</a>
        <a className="textlink" data-rustjx-link href="/benchmarks/all">All benchmarks</a>
      </nav>
    </section>
  </article>;
}
