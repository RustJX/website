const releases = [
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
    <p className="changelog-intro">Release notes for the RustJX framework.</p>
    <ol className="release-timeline">
      {releases.map(release => <li key={release.version}>
        <section className="change-day" aria-labelledby={`v${release.version}`}>
          <header>
            <h2 id={`v${release.version}`}>v{release.version}</h2>
            <time dateTime={release.date}>{release.displayDate}</time>
          </header>
          <div className="release-notes">
            <h3>{release.title}</h3>
            <ul>{release.changes.map(change => <li key={change}>{change}</li>)}</ul>
            <a href={`https://crates.io/crates/rustjx/${release.version}`}>View on crates.io ↗</a>
          </div>
        </section>
      </li>)}
    </ol>
  </article>;
}
