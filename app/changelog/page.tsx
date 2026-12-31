import { useSyncExternalStore } from "react";

const releases = [
  {
    version: "0.3.3",
    date: "2026-12-31",
    displayDate: "December 31, 2026",
    title: "Automatic reloads and Markdown for prerendered pages",
    changes: [
      <>Run <code>cargo rustjx dev</code> and edit a React page or a Rust loader. Open pages
        reload after a successful build. If compilation fails, the last working server stays
        up while you fix the error.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/125" target="_blank" rel="noopener noreferrer">PR #125</a></>,
      <>The file watcher now skips Cargo’s configured target directory, so custom build
        folders no longer trigger a rebuild loop.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/127" target="_blank" rel="noopener noreferrer">PR #127</a></>,
      <>Static builds now write a Markdown file beside each prerendered HTML page. Look up its
        digest in the static manifest’s <code>markdown</code> field. Use <code>data-md-ignore</code>
        {" "}to omit an element and its contents.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/116" target="_blank" rel="noopener noreferrer">PR #116</a></>,
      <>The engine and CLI lockfiles now pin <code>serde_json</code> 1.0.157.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/124" target="_blank" rel="noopener noreferrer">PR #124</a></>,
      <>Set <code>rustjx = "0.3.3"</code> in <code>Cargo.toml</code> and install the matching CLI.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/130" target="_blank" rel="noopener noreferrer">PR #130</a>
        <pre><code>cargo install cargo-rustjx --version 0.3.3 --locked</code></pre></>,
    ],
  },
  {
    version: "0.3.2",
    date: "2026-12-22",
    displayDate: "December 22, 2026",
    title: "Offline diagnostics, CLI help and clearer build errors",
    groups: [
      {
        title: "",
        changes: [
          <>Run <code>cargo rustjx doctor</code> from your project root to check your Rust tools,
            dependencies and configuration offline. It leaves project files unchanged.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/94" target="_blank" rel="noopener noreferrer">PR #94</a></>,
          <>Run <code>cargo rustjx help build</code> to see the same usage as <code>cargo rustjx build --help</code>.
            Use <code>cargo rustjx help</code> for general usage.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/111" target="_blank" rel="noopener noreferrer">PR #111</a></>,
          <><code>server-bundle</code> now names the rejected output path or runtime value, including
            runtimes declared in an entry file.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/112" target="_blank" rel="noopener noreferrer">PR #112</a></>,
          <>The React build now reports invalid types for <code>static_html</code> and <code>static_paths</code>
            {" "}in <code>.rustjx.config</code>.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/115" target="_blank" rel="noopener noreferrer">PR #115</a></>,
          <>Install the stable CLI with Cargo.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/118" target="_blank" rel="noopener noreferrer">PR #118</a>
            <pre><code>cargo install cargo-rustjx --version 0.3.2 --locked</code></pre></>,
        ],
      },
      {
        title: "Guides and tests",
        changes: [
          <>The starter README shows how to install TypeScript and run <code>cargo rustjx check</code>.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/109" target="_blank" rel="noopener noreferrer">PR #109</a></>,
          <>The new <a href="https://github.com/RustJX/rustjx/blob/main/docs/redirects.md" target="_blank" rel="noopener noreferrer">redirect guide</a> shows
            how to move a route and keep its query string. Tests cover 307 and 308 responses.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/110" target="_blank" rel="noopener noreferrer">PR #110</a>{" "}
            <a href="https://github.com/RustJX/rustjx/pull/114" target="_blank" rel="noopener noreferrer">PR #114</a></>,
          <>Run <code>sh examples/pages-docker/smoke-test.sh</code> to check static pages and request-time
            rendering in the Docker example.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/85" target="_blank" rel="noopener noreferrer">PR #85</a></>,
          <>New tests cover custom 404 pages with and without a root layout and verify
            that <code>cargo rustjx new</code> creates no files when stdin is closed and no name is given.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/108" target="_blank" rel="noopener noreferrer">PR #108</a>{" "}
            <a href="https://github.com/RustJX/rustjx/pull/113" target="_blank" rel="noopener noreferrer">PR #113</a></>,
          <>CLI tests check that help and version flags produce the same output through Cargo
            and when you run the binary directly.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/81" target="_blank" rel="noopener noreferrer">PR #81</a></>,
          <>New tests verify that cancelling one visit leaves a shared page request available to
            another visit, and that both visits receive the original error if the request fails.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/107" target="_blank" rel="noopener noreferrer">PR #107</a></>,
          <>The V8 garbage collection test now prints the end of the trace without splitting a
            UTF-8 character, keeping the original failure message readable.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/117" target="_blank" rel="noopener noreferrer">PR #117</a></>,
        ],
      },
    ],
  },
  {
    version: "0.3.1",
    date: "2026-12-18",
    displayDate: "December 18, 2026",
    title: "Choose the language and hydration for each page",
    changes: [
      <>Use <code>page.lang("fr")</code> in a loader to set the document language on the first
        request and during client navigation. For a read-only page, chain <code>.server_only()</code>
        to omit the hydration script and embedded props.</>,
      <>On a table of 100 orders, the server-only response used 46.5% fewer HTML bytes.
        See the{" "}<a href="/benchmarks/server-only" data-rustjx-link>RC.1 and RC.2 benchmark</a>
        {" "}for the workload, latency and all 18 runs.</>,
      <>The CLI now suggests corrections for typos, supports help for each command and includes
        the file path in server-bundle errors. To upgrade from a release candidate, set
        {" "}<code>rustjx = "0.3.1"</code> in <code>Cargo.toml</code> and install the stable CLI.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/93" target="_blank" rel="noopener noreferrer">PR #93</a>
        <pre><code>cargo install cargo-rustjx --version 0.3.1 --locked</code></pre></>,
    ],
  },
  {
    version: "0.3.1-rc.2",
    date: "2026-12-18",
    displayDate: "December 18, 2026",
    prerelease: true,
    title: "Server-only pages",
    groups: [
      {
        title: "",
        changes: [
          <>Call <code>page.server_only()</code> before rendering a read-only page. The response keeps
            the HTML, metadata and stylesheet and skips the embedded props and hydration script.
            Client navigation loads the full document.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/91" target="_blank" rel="noopener noreferrer">PR #91</a></>,
          <>Install the matching CLI in a separate directory to try RC.2. For an existing app, set
            {" "}<code>rustjx = "=0.3.1-rc.2"</code> in <code>Cargo.toml</code>.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/92" target="_blank" rel="noopener noreferrer">PR #92</a>
            <pre><code>{`cargo install cargo-rustjx --version 0.3.1-rc.2 --locked --root .rustjx-rc`}</code></pre></>,
        ],
      },
    ],
  },
  {
    version: "0.3.1-rc.1",
    date: "2026-12-18",
    displayDate: "December 18, 2026",
    prerelease: true,
    title: "Page language and CLI improvements",
    groups: [
      {
        title: "Try the release candidate",
        changes: [
          <>Install the CLI separately to try the
            release candidate. New apps created with this CLI use the matching engine.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/90" target="_blank" rel="noopener noreferrer">PR #90</a>
            <pre><code>{`cargo install cargo-rustjx --version 0.3.1-rc.1 --locked --root .rustjx-rc
./.rustjx-rc/bin/cargo-rustjx new my-app`}</code></pre></>,
        ],
      },
      {
        title: "Pages",
        changes: [
          <>Set the document language in a loader with <code>page.lang("fr")</code>. The language applies to
            the initial HTML and to client navigation, even when the URL has no locale prefix.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/88" target="_blank" rel="noopener noreferrer">PR #88</a></>,
        ],
      },
      {
        title: "CLI",
        changes: [
          <>Run <code>cargo rustjx server-bundle --help</code> to see the available runtimes. You can also
            use <code>-h</code> or <code>--help</code> with <code>new</code>, <code>build</code>, <code>check</code> and <code>dev</code>.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/84" target="_blank" rel="noopener noreferrer">PR #84</a></>,
          <>Mistype a command like <code>cargo rustjx buid</code> and the CLI suggests <code>build</code> when
            there is one clear match.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/77" target="_blank" rel="noopener noreferrer">PR #77</a></>,
          <><code>server-bundle</code> includes the input path in file errors and tells you when the path points
            to a directory. Regression tests cover nested paths and check that failures leave no output file.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/76" target="_blank" rel="noopener noreferrer">PR #76</a>{" "}
            <a href="https://github.com/RustJX/rustjx/pull/78" target="_blank" rel="noopener noreferrer">PR #78</a></>,
        ],
      },
      {
        title: "Guides and tests",
        changes: [
          <>Look up settings and defaults in the <a href="https://github.com/RustJX/rustjx/blob/main/docs/configuration.md" target="_blank" rel="noopener noreferrer">configuration reference</a>
            {" "}or follow the <a href="https://github.com/RustJX/rustjx/tree/main/examples/hybrid" target="_blank" rel="noopener noreferrer">hybrid example</a> to run TypeScript handlers in V8 and Node.js behind one router.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/79" target="_blank" rel="noopener noreferrer">PR #79</a>{" "}
            <a href="https://github.com/RustJX/rustjx/pull/64" target="_blank" rel="noopener noreferrer">PR #64</a></>,
          <>Navigation tests cover modified clicks, middle clicks, downloads, external links and links that open in a new tab.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/75" target="_blank" rel="noopener noreferrer">PR #75</a>{" "}
            <a href="https://github.com/RustJX/rustjx/pull/89" target="_blank" rel="noopener noreferrer">PR #89</a></>,
          <>New tests cover hostname limits, IPv6 formatting and dynamic route parameter names.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/82" target="_blank" rel="noopener noreferrer">PR #82</a>{" "}
            <a href="https://github.com/RustJX/rustjx/pull/80" target="_blank" rel="noopener noreferrer">PR #80</a></>,
          <>Pull requests now run Rust formatting checks and the CLI test suite.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/61" target="_blank" rel="noopener noreferrer">PR #61</a></>,
        ],
      },
    ],
  },
  {
    version: "0.3.0",
    date: "2026-12-16",
    displayDate: "December 16, 2026",
    title: "TypeScript endpoints in your Rust server",
    groups: [
      {
        title: "Server handlers",
        changes: [
          <>Enable the experimental <code>handlers</code> feature to run trusted TypeScript
            endpoints in V8 without Node.js. Bundle an endpoint with the CLI, then mount it
            with <code>App::api</code>.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/51" target="_blank" rel="noopener noreferrer">PR #51</a>
            <pre><code>cargo rustjx server-bundle handlers/auth.ts target/private/auth.js</code></pre></>,
          <>Enable <code>node-handlers</code> to choose V8 or Node.js per endpoint. A Node.js endpoint
            starts a private worker on its first request and retires it after 30 seconds of inactivity.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/52" target="_blank" rel="noopener noreferrer">PR #52</a></>,
          <>Enable <code>postgres</code> to run parameterized queries and transactions against a local
            PostgreSQL database. Each request can use up to four local database connections.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/50" target="_blank" rel="noopener noreferrer">PR #50</a></>,
          <>Trusted V8 handlers can generate random values and UUIDs, hash data with SHA-2,
            sign and verify with HMAC, and encrypt and decrypt with AES-GCM.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/49" target="_blank" rel="noopener noreferrer">PR #49</a></>,
          <>Async handlers run in a fresh V8 isolate per request with a 15-second deadline.
            Grant access to individual HTTPS origins to enable outbound fetch requests.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/48" target="_blank" rel="noopener noreferrer">PR #48</a></>,
          <>Enable <code>handlers</code> to use buffered Request, Response, Headers and URL APIs
            in trusted V8 contexts.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/47" target="_blank" rel="noopener noreferrer">PR #47</a></>,
        ],
      },
      {
        title: "Upgrading from 0.2",
        changes: [
          <>The 0.3.0 CLI creates apps with the 0.3.0 engine. Upgrade both packages together.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/63" target="_blank" rel="noopener noreferrer">PR #63</a></>,
          <><code>InvalidRevalidationPath::path()</code> now returns the rejected input.
            Replace <code>Err(InvalidRevalidationPath)</code> with <code>Err(err)</code>.
            Use the error returned by <code>revalidate_path</code> instead of constructing it directly.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/22" target="_blank" rel="noopener noreferrer">PR #22</a>
            <pre><code>{`let err = cache.revalidate_path("/blog?draft").unwrap_err();
assert_eq!(err.path(), "/blog?draft");`}</code></pre></>,
        ],
      },
      {
        title: "CLI and builds",
        changes: [
          <>Run <code>cargo rustjx check</code> to type-check an application with its own TypeScript
            compiler and <code>tsconfig.json</code> without emitting JavaScript.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/53" target="_blank" rel="noopener noreferrer">PR #53</a></>,
          <>The Bun build now accepts <code>static_html</code> and <code>static_paths</code> in{" "}
            <code>.rustjx.config</code>. The Rust CLI validates and applies both settings.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/20" target="_blank" rel="noopener noreferrer">PR #20</a></>,
          <><code>cargo rustjx new</code> now includes a README with instructions for running the application.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/28" target="_blank" rel="noopener noreferrer">PR #28</a></>,
          <><code>cargo rustjx --help</code> now describes what each command does.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/40" target="_blank" rel="noopener noreferrer">PR #40</a></>,
          <>The CLI now reports <code>unrecognized arguments</code> before printing usage
            instructions when a command is invalid.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/24" target="_blank" rel="noopener noreferrer">PR #24</a></>,
        ],
      },
      {
        title: "Server rendering",
        changes: [
          <>The server now tells V8 when a render context is ready for garbage collection,
            even if the render failed.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/59" target="_blank" rel="noopener noreferrer">PR #59</a></>,
          <>After each server render, RustJX runs pending V8 tasks so garbage collection
            can progress between requests.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/62" target="_blank" rel="noopener noreferrer">PR #62</a></>,
          <>Rendered HTML now includes a generator meta tag identifying RustJX.</>,
        ],
      },
      {
        title: "Examples and documentation",
        changes: [
          <>The examples index links to the Better Auth and PostgreSQL handler, mixed V8 and
            Node.js endpoints, and a Docker app with static and server-rendered pages.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/60" target="_blank" rel="noopener noreferrer">PR #60</a></>,
          <>The Docker example in <code>examples/pages-docker</code> builds without Bun and
            serves prerendered pages alongside a request-time SSR route at <code>/live</code>.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/26" target="_blank" rel="noopener noreferrer">PR #26</a></>,
          <>The engine and CLI packages now link to the project homepage and documentation.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/41" target="_blank" rel="noopener noreferrer">PR #41</a></>,
          <>The contributing guide shows where to edit CLI configuration and route discovery
            and how to run the corresponding tests.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/23" target="_blank" rel="noopener noreferrer">PR #23</a></>,
          <>The contributing guide now points to GitHub Discussions for questions and ideas.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/42" target="_blank" rel="noopener noreferrer">PR #42</a></>,
        ],
      },
      {
        title: "Tests and community",
        changes: [
          <>Cache-Control tests now cover quoted commas and escaped quotes in directive values.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/27" target="_blank" rel="noopener noreferrer">PR #27</a></>,
          <>Page cache tests now cover least recently used entry eviction and key invalidation.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/25" target="_blank" rel="noopener noreferrer">PR #25</a></>,
          <>Contributors can find the project’s code of conduct in the contributing guide.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/43" target="_blank" rel="noopener noreferrer">PR #43</a></>,
          <>The GitHub repository now links to RustJX on GitHub Sponsors.{" "}
            <a href="https://github.com/RustJX/rustjx/pull/9" target="_blank" rel="noopener noreferrer">PR #9</a></>,
        ],
      },
    ],
  },
  {
    version: "0.2.3",
    date: "2026-12-09",
    displayDate: "December 9, 2026",
    title: "Build-time HTML and V8 snapshots",
    changes: [
      <><code>cargo rustjx build</code> now embeds HTML for eligible pages by default.
        The server can serve those pages without starting V8.</>,
      <>Dynamic SSR now uses a V8 startup snapshot by default. Each render gets a fresh
        JavaScript context initialized from the snapshot.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/8" target="_blank" rel="noopener noreferrer">PR #8</a></>,
    ],
  },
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
      <>Render React pages to HTML in Rust with the embedded Boa engine, then hydrate the same components in the browser.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/1" target="_blank" rel="noopener noreferrer">PR #1</a></>,
      <>Define routes and nested layouts with files. Add a Rust loader beside a page to supply its data and metadata.{" "}
        <a href="https://github.com/RustJX/rustjx/pull/2" target="_blank" rel="noopener noreferrer">PR #2</a></>,
      "Prefetch internal links and navigate between pages without a full reload.",
      "Embed the React bundles in the Rust executable for deployment.",
    ],
  },
];

const stable = releases.filter(release => !release.prerelease);
const candidates = releases.filter(release => release.prerelease);

function subscribeToHash(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

function selectedTab() {
  const hash = window.location.hash;
  return hash === "#release-candidates" || candidates.some(release => hash === "#v" + release.version)
    ? "release-candidates" : "stable";
}

function Timeline({ entries }: { entries: typeof releases }) {
  return (
    <ol className="release-timeline">
      {entries.map(release => <li key={release.version}>
        <section className="change-day" aria-labelledby={`v${release.version}`}>
          <header>
            <h2 id={`v${release.version}`}>v{release.version}</h2>
            {release.prerelease && <span>Pre-release</span>}
            <time dateTime={release.date}>{release.displayDate}</time>
          </header>
          <div className="release-notes">
            <h3>{release.title}</h3>
            {(release.groups ?? [{ title: "", changes: release.changes }]).map(group =>
              <div key={group.title}>
                {group.title && <h4>{group.title}</h4>}
                <ul>{group.changes.map((change, i) => <li key={i}>{change}</li>)}</ul>
              </div>
            )}
            <a href={`https://crates.io/crates/rustjx/${release.version}`} target="_blank" rel="noopener noreferrer">View on crates.io ↗</a>
          </div>
        </section>
      </li>)}
    </ol>
  );
}

function WebsiteUpdates() {
  return (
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
  );
}

const tabs = [
  { id: "stable", label: "Stable", entries: stable },
  { id: "release-candidates", label: "Release candidates", entries: candidates },
];

export default function Changelog() {
  const active = useSyncExternalStore(subscribeToHash, selectedTab, () => "stable");

  return <article className="container changelog">
    <h1>Changelog</h1>
    <p className="changelog-intro">Framework releases and updates to the RustJX website.</p>
    <div className="release-tabs" role="tablist" aria-label="Release channel">
      {tabs.map(({ id, label }, index) =>
        <a key={id} id={id + "-tab"} href={"#" + id} role="tab" aria-controls={id}
          aria-selected={active === id} tabIndex={active === id ? 0 : -1}
          onKeyDown={event => {
            let next;
            switch (event.key) {
              case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
              case "ArrowRight": next = (index + 1) % tabs.length; break;
              case "Home": next = 0; break;
              case "End": next = tabs.length - 1; break;
              case " ": next = index; break;
              default: return;
            }
            event.preventDefault();
            const tab = document.getElementById(tabs[next].id + "-tab")!;
            tab.click();
            tab.focus({ preventScroll: true });
          }}>{label}</a>
      )}
    </div>
    {tabs.map(({ id, entries }) =>
      <div key={id} className="release-panel" id={id} role="tabpanel"
        aria-labelledby={id + "-tab"} hidden={active !== id} tabIndex={0}>
        <Timeline entries={entries} />
        {id === "stable" && <WebsiteUpdates />}
      </div>
    )}
  </article>;
}
