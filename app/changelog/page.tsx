const releases = [
  {
    version: "0.2.2",
    date: "2026-12-09",
    displayDate: "December 9, 2026",
    title: "V8 startup snapshots for dynamic SSR",
    changes: [
      <>Use <code>App::with_v8_snapshot_workers(1)</code> when your server bundle has deterministic
        module initialization. The worker runs the bundle once at startup. Each HTML request restores
        a fresh JavaScript context from that snapshot and receives its own props.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/7" target="_blank" rel="noopener noreferrer">PR #7</a></>,
      <>Snapshot workers limit V8’s young generation to 48 MiB per isolate so it can reclaim
        discarded request contexts sooner.</>,
      <>Fixed an intermittent crash when snapshot and ordinary V8 workers started at the same time.</>,
      <>The 0.2.2 CLI generates new projects with the 0.2.2 engine dependency.</>,
    ],
  },
  {
    version: "0.2.1",
    date: "2026-12-08",
    displayDate: "December 8, 2026",
    title: "Native CLI builds and page request queues",
    changes: [
      <><code>cargo rustjx new</code> downloads standalone esbuild and the starter React packages,
        verifies their checksums, and compiles the app. Start it with <code>cargo run</code>.
        Use <code>cargo rustjx build</code> to rebuild frontend assets.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/6" target="_blank" rel="noopener noreferrer">PR #6</a></>,
      <>When all page slots are busy, requests can now wait up to 15 seconds by default.
        The default queue has no limit on the number of waiting requests. Set a limit and
        timeout with <code>App::page_queue</code>.</>,
    ],
  },
  {
    version: "0.2.0",
    date: "2026-12-08",
    displayDate: "December 8, 2026",
    title: "V8 is the default renderer",
    changes: [
      <>Apps now start one V8 worker that compiles the server bundle once. Each HTML request gets
        a fresh JavaScript context. Set <code>App::with_v8_workers</code> to run more renders in parallel.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/5" target="_blank" rel="noopener noreferrer">PR #5</a></>,
      <>For low-traffic apps that prioritize idle memory, set <code>default-features = false</code> and{" "}
        <code>features = ["boa"]</code> on the RustJX dependency. This builds the app without V8.</>,
      <>The <code>cargo-rustjx</code> 0.2.0 CLI creates projects using the 0.2 engine.</>,
    ],
  },
  {
    version: "0.1.1",
    date: "2026-12-08",
    displayDate: "December 8, 2026",
    title: "Optional V8 rendering",
    changes: [
      <>Enable the <code>v8</code> feature and select <code>App::with_v8_workers</code> for HTML rendering.
        Each worker compiles the bundle once and runs it in a fresh context for every request.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/4" target="_blank" rel="noopener noreferrer">PR #4</a></>,
      <>When all page slots are busy, requests wait in arrival order for the next available slot.
        An expired wait returns HTTP 503. Set a queue capacity and wait timeout with{" "}
        <code>App::page_queue</code>.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/3" target="_blank" rel="noopener noreferrer">PR #3</a></>,
      "Add named meta tags, Open Graph properties and JSON-LD to the page head.",
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-07",
    displayDate: "December 7, 2026",
    title: "First public release",
    changes: [
      "Render React pages to HTML in Rust with the embedded Boa engine, then hydrate the same components in the browser.",
      "Define routes and nested layouts with files. Add a Rust loader beside a page to supply its data and metadata.",
      "Prefetch internal links and navigate between pages without a full reload.",
      "Embed the React bundles in the Rust executable for deployment.",
    ],
  },
];

export default function Changelog() {
  return <article className="container changelog">
    <h1>Changelog</h1>
    <p className="changelog-intro">Framework releases and updates to the RustJX website.</p>
    <ol className="release-timeline">
      <li>
        <section className="change-day" aria-labelledby="unreleased">
          <header><h2 id="unreleased">Unreleased</h2></header>
          <div className="release-notes">
            <h3>Build-time HTML and V8 snapshots</h3>
            <ul>
              <li><code>cargo rustjx build</code> now embeds HTML for eligible pages by default.
                The server can serve those pages without starting V8.</li>
              <li>Dynamic SSR now uses a V8 startup snapshot by default. Each render gets a fresh
                JavaScript context initialized from the snapshot.{" "}
                <a href="https://github.com/RustJX/rustjx/pull/8" target="_blank" rel="noopener noreferrer">PR #8</a></li>
            </ul>
          </div>
        </section>
      </li>
      {releases.map(release => <li key={release.version}>
        <section className="change-day" aria-labelledby={`v${release.version}`}>
          <header>
            <h2 id={`v${release.version}`}>v{release.version}</h2>
            <time dateTime={release.date}>{release.displayDate}</time>
          </header>
          <div className="release-notes">
            <h3>{release.title}</h3>
            <ul>{release.changes.map((change, i) => <li key={i}>{change}</li>)}</ul>
            <a href={`https://crates.io/crates/rustjx/${release.version}`} target="_blank" rel="noopener noreferrer">View on crates.io ↗</a>
          </div>
        </section>
      </li>)}
    </ol>
    <section className="change-day website-updates" aria-labelledby="website-updates">
      <header>
        <h2 id="website-updates">Website updates</h2>
        <time dateTime="2026-12-08">December 8, 2026</time>
      </header>
      <div className="release-notes">
        <h3>Request walkthrough and benchmarks</h3>
        <ul>
          <li><a href="/#example">Follow a blog request</a> from its Rust handler to the React page
            and the HTML sent to the browser.</li>
          <li>The <a href="/#benchmarks">performance comparison</a> now names both framework versions
            and shows clean builds alongside rebuild times and peak memory. Expand “How we measured”
            for the test conditions and individual runs.</li>
        </ul>
      </div>
    </section>
  </article>;
}
