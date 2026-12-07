import { CardWave } from "./card-wave";
import { RoutingDiagram, PrefetchDiagram, CacheDiagram, BinaryDiagram, RedirectDiagram } from "./feature-diagrams";

const guides = [
  { title: "Nested layouts", href: "/docs/routing/layouts", text: "Keep shared UI and its React state mounted between related pages." },
  { title: "Page metadata", href: "/docs/routing/metadata", text: "Set titles, canonical URLs and sharing metadata in your Rust handler." },
  { title: "JSON endpoints", href: "/docs/routing/api", text: "Serve structured data alongside your pages with Axum handlers." },
];

export function FrameworkFeatures({ showWave }: { showWave: boolean }) {
  return <section id="framework-features" className="framework container" aria-labelledby="framework-title">
    <header>
      <h2 id="framework-title">Inside the framework</h2>
      <p>Route requests, navigate between pages and ship a single executable.</p>
    </header>
    <div className="framework-grid">
      <a data-rustjx-link className="framework-card route-card" href="/docs/routing/routes">
        {showWave && <CardWave rotation={20} />}
        <h3>File-based routing</h3>
        <p>Define the page in TSX. Load its data in the Rust file beside it.</p>
        <RoutingDiagram />
      </a>
      <a data-rustjx-link className="framework-card prefetch-card" href="/docs/navigation/client-navigation">
        {showWave && <CardWave rotation={160} />}
        <h3>Link prefetching</h3>
        <p>Marked links can load page data before the visitor clicks.</p>
        <PrefetchDiagram />
      </a>
      <a data-rustjx-link className="framework-card cache-card" href="/docs/navigation/revalidation">
        {showWave && <CardWave rotation={-35} />}
        <h3>Cache invalidation</h3>
        <p>After a write, tell open tabs which cached paths to discard.</p>
        <CacheDiagram />
      </a>
      <a data-rustjx-link className="framework-card binary-card" href="/docs/deployment/single-binary">
        {showWave && <CardWave rotation={205} />}
        <h3>One executable</h3>
        <p>Cargo embeds the server and browser bundles in the binary you deploy.</p>
        <BinaryDiagram />
      </a>
      <a data-rustjx-link className="framework-card framework-redirect" href="/docs/routing/redirects">
        {showWave && <CardWave rotation={65} />}
        <h3>Permanent redirects</h3>
        <p>Move a route and keep its query string. This docs chapter redirects to its first page.</p>
        <RedirectDiagram />
      </a>
    </div>
    <div className="framework-guides">
      {guides.map(guide => <a data-rustjx-link key={guide.href} href={guide.href}>
        <h3>{guide.title} <span aria-hidden="true">↗</span></h3><p>{guide.text}</p>
      </a>)}
    </div>
  </section>;
}
