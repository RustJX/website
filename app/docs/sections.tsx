import type { ReactNode } from "react";
import { StarterPrompt } from "./starter-prompt";

function Code({ children }: { children: string }) {
  return <pre tabIndex={0}><code>{children}</code></pre>;
}

export type DocSection = { id: string; title: string; body: ReactNode };

export const sections: Record<string, DocSection[]> = {
  "ai-prompt": [
    {
      id: "starter-prompt", title: "Give your agent this prompt",
      body: <>
        <p>Open a folder in a coding agent that can create files and run commands. Copy the prompt below, paste it into the agent’s chat and send it as written. When it asks what to build, describe your idea in your own language. For example, “I’d like a page for my pottery classes with a weekly schedule.”</p>
        <StarterPrompt />
        <p>Open the preview link the agent gives you. To make a change, describe what you want in the same chat, such as “Move the schedule to the top of the page.”</p>
      </>,
    },
  ],
  "blog": [
    {
      id: "set-up-the-project", title: "Set up the project",
      body: <>
        <p>Want your coding agent to set things up for you? <a data-rustjx-link href="/docs/getting-started/ai-prompt">Copy the starter prompt</a> and tell your agent what you’d like to build.</p>
        <p>Install stable Rust, then create a RustJX application. The CLI installs the starter’s React packages, builds the bundles and compiles the server. You can run it immediately with <code>cargo run</code>.</p>
        <Code>{`cargo install cargo-rustjx --locked && cargo rustjx new my-app
cd my-app
mkdir -p app/blog`}</Code>
      </>,
    },
    {
      id: "create-the-react-page", title: "Create the React page",
      body: <>
        <p>Create <code>app/blog/page.tsx</code>. Its default export renders the page at <code>/blog</code>.</p>
        <Code>{`export default function Blog() {
  return <h1>Field notes</h1>;
}`}</Code>
      </>,
    },
    {
      id: "register-the-rust-handler", title: "Start the Rust server",
      body: <>
        <p>The generated <code>src/main.rs</code> uses <code>rustjx::app!</code> to serve the discovered pages.</p>
        <Code>{`fn main() -> std::io::Result<()> {
    rustjx::app!().serve()
}`}</Code>
      </>,
    },
    {
      id: "run-the-application", title: "Run the application",
      body: <>
        <p>Start the development server from the application root.</p>
        <Code>{`cargo rustjx dev`}</Code>
        <p>Open <code>http://127.0.0.1:3000/blog</code>. Change “Field notes” in <code>app/blog/page.tsx</code> and save. RustJX rebuilds the app and reloads the page automatically. If a build fails, the last working server keeps running. Fix the error shown in the terminal and save again.</p>
        <p>To change the listening address or document language, see <a data-rustjx-link href="/docs/getting-started/configuration">Project configuration</a>.</p>
      </>,
    },
  ],
  "configuration": [
    {
      id: "project-defaults", title: "Configure the application",
      body: <>
        <p><code>rustjx::app!().serve()</code> starts a server on <code>127.0.0.1:3000</code> with English (<code>en</code>) as its document language. To override a default, create an optional TOML file named <code>.rustjx.config</code> beside your application’s <code>Cargo.toml</code>.</p>
        <Code>{`[server]
host = "127.0.0.1"
port = 8080

[i18n]
default_locale = "en"
supported_locales = ["tr", "pt-BR"]`}</Code>
        <p>Each setting is optional. For example, setting only <code>port = 8080</code> under <code>[server]</code> serves the app at <code>127.0.0.1:8080</code>. The host accepts a hostname or an IP address, including IPv6.</p>
        <p>The default locale is always supported. Add other language tags to <code>supported_locales</code> using the same spelling as your URLs. See <a data-rustjx-link href="/docs/routing/routes#locale-routes">Set the document language</a> for a localized route and its 404 behavior.</p>
      </>,
    },
    {
      id: "apply-settings", title: "Apply settings at build time or startup",
      body: <>
        <p>The React build reads the config and Cargo embeds the settings in the executable. During development, <code>cargo rustjx dev</code> watches <code>.rustjx.config</code> and rebuilds the app when you save it. For production, rerun both build steps after editing the file. The deployed binary can run on its own.</p>
        <p>To choose an explicit address in Rust, change existing <code>.serve(address)</code> calls to <code>.serve_at(address)</code>. Use <code>.serve()</code> to read the embedded address. At startup <code>RUSTJX_ADDR</code> overrides either choice. A wildcard bind also requires a public URL, as shown in the <a data-rustjx-link href="/docs/deployment/single-binary">deployment guide</a>.</p>
      </>,
    },
  ],
  "rendering": [
    {
      id: "render-the-initial-html", title: "Render the initial HTML",
      body: <>
        <p>Axum receives the request. Your Rust handler loads the data and passes serializable props and metadata to <code>page.render(props, metadata).await</code>. RustJX runs the compiled React tree in an embedded V8 JavaScript engine by default. The first HTML response contains the article, its layouts, the document head and the initial props.</p>
      </>,
    },
    {
      id: "hydrate-in-the-browser", title: "Hydrate in the browser",
      body: <>
        <p>In the browser, React hydrates that same TSX tree with the embedded props. View the page source for your new route to see its heading before hydration.</p>
      </>,
    },
  ],
  "routes": [
    {
      id: "map-files-to-routes", title: "Map files to routes",
      body: <>
        <p>The build maps each <code>app/**/page.tsx</code> to a GET route. By default the component receives decoded URL parameters in a <code>params</code> prop. For example, <code>app/blog/[slug]/page.tsx</code> serves <code>/blog/first-post</code> with <code>params.slug</code> set to <code>first-post</code>. Rebuild the bundles and the binary after adding, moving or removing a page or loader.</p>
        <Code>{`app/
  layout.tsx
  not-found.tsx
  style.css
  blog/
    layout.tsx
    page.tsx
    [slug]/
      page.tsx
      page.rs
src/
  main.rs
  posts.rs`}</Code>
      </>,
    },
    {
      id: "register-get-handlers", title: "Load data for a page",
      body: <>
        <p>Add <code>page.rs</code> beside a page component when Rust needs to supply its props, metadata or status. RustJX calls its <code>load</code> function for both document and client navigation requests.</p>
        <Code>{`// app/blog/page.rs
use axum::response::Response;
use rustjx::{Metadata, Page};

pub(super) async fn load(page: Page) -> Response {
    page.render((), Metadata::title("Field notes")).await
}`}</Code>
      </>,
    },
    {
      id: "read-a-route-parameter", title: "Read a route parameter",
      body: <>
        <p>Use Axum’s <code>Path</code> to read a route parameter or <code>Query</code> to deserialize the query string. In this minimal article handler, the default export of <code>app/blog/[slug]/page.tsx</code> receives a <code>post</code> prop. Here, <code>posts::find</code> represents your application’s post lookup.</p>
        <Code>{`// app/blog/[slug]/page.rs
pub(super) async fn load(page: Page, Path(slug): Path<String>) -> Response {
    let Some(post) = posts::find(&slug) else {
        return page.not_found().await;
    };
    page.render(json!({ "post": post }), Metadata::title(post.title)).await
}`}</Code>
      </>,
    },
    {
      id: "locale-routes", title: "Set the document language",
      body: <>
        <p>Use a <code>[locale]</code> directory to select the page language from the URL. The default is English. To set the default language and enable other locales, add an optional TOML file named <code>.rustjx.config</code> next to <code>Cargo.toml</code> and rebuild the application bundles and Rust binary.</p>
        <Code>{`[i18n]
default_locale = "en"
supported_locales = ["tr", "pt-BR"]`}</Code>
        <p>For <code>app/[locale]/blog/page.tsx</code>, visiting <code>/tr/blog</code> sets <code>html.lang</code> to <code>tr</code> on the first response. Client navigation updates it when following links or returning to a cached page with Back or Forward. Read <code>params.locale</code> in a file page or <code>page.locale()</code> in a Rust loader.</p>
        <p>An unsupported locale returns HTTP 404 in the default language before the loader runs. If the loader calls <code>page.not_found()</code> for a missing article in a supported locale, the 404 keeps the requested language.</p>
      </>,
    },
  ],
  "layouts": [
    {
      id: "define-a-shared-layout", title: "Define a shared layout",
      body: <>
        <p>Default-export a React component that accepts <code>children</code> from each <code>layout.tsx</code>. The root layout wraps the whole site. The blog layout wraps both the index and individual articles, so both can use the same navigation.</p>
        <Code>{`import type { ReactNode } from "react";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <section>
    <nav><a data-rustjx-link href="/blog">All posts</a></nav>
    {children}
  </section>;
}`}</Code>
      </>,
    },
    {
      id: "preserve-layout-state", title: "Preserve layout state",
      body: <>
        <p>During client navigation, React keeps shared layouts mounted. State owned by the blog layout survives a switch between two articles.</p>
      </>,
    },
  ],
  "metadata": [
    {
      id: "set-layout-defaults", title: "Set layout defaults",
      body: <>
        <p>Use <code>layout_metadata</code> for defaults and pass a <code>Metadata</code> value to <code>Page::render</code> for an individual response. RustJX merges fields from the root, then the matching section, then the page. A post can supply its own title while inheriting the blog description.</p>
        <Code>{`app.layout_metadata("/", Metadata::title("Field Notes"))
    .layout_metadata("/blog", Metadata {
        description: Some("Notes on Rust and React.".into()),
        ..Metadata::default()
    })`}</Code>
      </>,
    },
    {
      id: "set-page-and-sharing-fields", title: "Set page and sharing fields",
      body: <>
        <p>Page fields include <code>title</code>, <code>description</code>, <code>canonical</code>, <code>robots</code>, <code>og_title</code>, <code>og_description</code> and <code>og_image</code>. Open Graph title and description fall back to their page equivalents. The canonical URL also supplies <code>og:url</code>. Relative canonical and image paths resolve against <code>RUSTJX_PUBLIC_URL</code>.</p>
      </>,
    },
    {
      id: "add-custom-meta-tags-and-json-ld", title: "Add custom meta tags and JSON-LD",
      body: <>
        <p>Use <code>Page::meta_name(name, content)</code> to add named meta tags, <code>Page::meta_property(property, content)</code> to add property-based meta tags (including Open Graph properties) and <code>Page::json_ld(&amp;serde_json::Value)</code> to embed JSON-LD structured data on a response.</p>
        <Code>{`page.meta_name("twitter:card", "summary_large_image")
    .meta_property("og:type", "article")
    .json_ld(&serde_json::json!({
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "Field Notes"
    }))
    .render(props, metadata)
    .await`}</Code>
        <p>Both <code>meta_name</code> and <code>meta_property</code> escape HTML attribute values (<code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code> and <code>&quot;</code>). <code>json_ld</code> serializes the JSON value and escapes <code>&lt;</code> characters as <code>\u003c</code> to protect HTML script parsing.</p>
      </>,
    },
  ],
  "not-found": [
    {
      id: "handle-a-missing-record", title: "Handle a missing record",
      body: <>
        <p>Return <code>page.not_found().await</code> when a record is missing.</p>
      </>,
    },
    {
      id: "customize-the-error-page", title: "Customize the error page",
      body: <>
        <p>Both a missing article and an unmatched URL render the root <code>app/not-found.tsx</code> inside the root layout with HTTP 404 and a <code>noindex</code> directive. RustJX supplies a default 404 view if you omit the file. For example, an article handler can return 404 for an unknown slug.</p>
      </>,
    },
  ],
  "redirects": [
    {
      id: "register-a-redirect", title: "Register a redirect",
      body: <>
        <p>Register local redirects on the app. RustJX evaluates them before page and API handlers. Named segments keep their URL encoding, and the destination inherits the original query string.</p>
        <Code>{`app.redirect("/", "/blog", RedirectKind::Temporary)
    .redirect("/old-blog/{slug}", "/blog/{slug}", RedirectKind::Permanent)`}</Code>
      </>,
    },
    {
      id: "choose-a-status-code", title: "Choose a status code",
      body: <>
        <p><code>Temporary</code> sends HTTP 307 and <code>Permanent</code> sends 308. Both preserve the request method. Use <code>SeeOther</code> for a 303, such as a redirect to a confirmation page after a form submission. A handler can also return an Axum redirect based on the request.</p>
      </>,
    },
    {
      id: "preserve-query-parameters", title: "Preserve query parameters",
      body: <>
        <p>For example, <code>/old-blog/server-rendering-with-rust?ref=mail</code> returns 308 with <code>/blog/server-rendering-with-rust?ref=mail</code> in the <code>Location</code> header.</p>
      </>,
    },
  ],
  "api": [
    {
      id: "register-a-json-handler", title: "Register a JSON handler",
      body: <>
        <p>Register an Axum method handler with <code>App::api</code>. An article endpoint can use the same Rust lookup as its page handler. The API can return data and its own status code directly, skipping React rendering.</p>
        <Code>{`app.api("/api/posts/{slug}", get(article_json))`}</Code>
      </>,
    },
    {
      id: "request-an-endpoint", title: "Request an endpoint",
      body: <>
        <Code>{`curl -i http://127.0.0.1:3001/api/posts/server-rendering-with-rust
curl -i http://127.0.0.1:3001/api/posts/missing`}</Code>
        <p>In your JSON handler, return the post with HTTP 200 for a known slug and a JSON error with HTTP 404 for a missing post. Page routes use GET and return HTTP 405 for unsupported methods such as POST.</p>
      </>,
    },
  ],
  "navigation": [
    {
      id: "enable-navigation-and-prefetch", title: "Enable navigation and prefetch",
      body: <>
        <p>Add <code>data-rustjx-link</code> to an internal link to enable client navigation. Add <code>data-rustjx-prefetch</code> to start loading its destination on pointer hover or keyboard focus.</p>
        <Code>{`<a data-rustjx-link data-rustjx-prefetch href="/blog/server-rendering-with-rust">
  Read the article
</a>`}</Code>
      </>,
    },
    {
      id: "load-the-destination", title: "Load the destination",
      body: <>
        <p>A click reuses a completed or in-flight prefetch. Otherwise the router requests page data from the same Rust handler using <code>Accept: application/vnd.rustjx.page+json</code>. It updates the content, metadata and history together. Back and Forward use the same router. Opening the link in a new tab gets a full HTML document.</p>
      </>,
    },
    {
      id: "reuse-a-visited-page", title: "Reuse a visited page",
      body: <>
        <p>Prefetch applies to the current page’s links and clears on navigation. To reuse an article on a later visit, configure a page cache lifetime in Rust.</p>
      </>,
    },
  ],
  "cache": [
    {
      id: "set-a-cache-lifetime", title: "Set a cache lifetime",
      body: <>
        <p>The visited-page cache is off by default. Set <code>App::client_cache</code> for the whole application or <code>Page::client_cache</code> for one response. Mark a response with <code>Page::session_independent</code> when its content is identical across sessions. For a blog, you could cache individual articles for five minutes and fetch the index on each return.</p>
        <Code>{`// Application default
let app = App::new("en", rustjx::assets!())
    .client_cache(Duration::from_secs(60));

// In the article handler
page.session_independent().client_cache(Duration::from_secs(300)).render(props, metadata).await

// In a handler that needs fresh data on every visit
page.client_cache(Duration::ZERO).render(props, metadata).await`}</Code>
      </>,
    },
    {
      id: "understand-cache-entries", title: "Understand cache entries",
      body: <>
        <p>Each tab keeps up to 32 navigation responses in memory. A direct visit uses the initial HTML for hydration. The first return requests page data so the router can check its HTTP cache headers. The path and query string identify an entry. Reading it again leaves its expiration time unchanged. A full reload clears the cache. Error responses and navigation responses with <code>Cache-Control: no-store</code> or <code>no-cache</code> are excluded from repeat visits.</p>
      </>,
    },
  ],
  "revalidation": [
    {
      id: "invalidate-after-a-write", title: "Invalidate after a write",
      body: <>
        <p>Extract <code>rustjx::Revalidator</code> in a mutation handler. After saving a change, invalidate each page that displays it. If a post’s title also appears in the index, invalidate both paths.</p>
        <Code>{`// Inside a handler that takes cache: Revalidator, after the write succeeds
cache.revalidate_path("/blog/server-rendering-with-rust")?;
cache.revalidate_path("/blog")?;`}</Code>
      </>,
    },
    {
      id: "match-paths-and-routes", title: "Match paths and routes",
      body: <>
        <p>A concrete pathname covers all its query variants. Pass the registered pattern <code>{'"/blog/{slug}"'}</code> to invalidate every article, or call <code>cache.revalidate_all()</code> for the whole app. A background task can hold a clone obtained from <code>app.revalidator()</code> before the server starts.</p>
      </>,
    },
    {
      id: "deliver-updates-to-tabs", title: "Deliver updates to tabs",
      body: <>
        <p>Open tabs receive server-sent events at <code>/_rustjx/revalidation</code>. They discard matching cached and prefetched data. The current view stays in place, and the next visit or prefetch requests fresh data. During a disconnect, navigation fetches directly. Reconnecting after a missed event clears the tab’s cache.</p>
        <p>Events are scoped to one app instance. With multiple instances, route each tab’s page requests and event stream to the same instance and deliver each invalidation to every instance.</p>
      </>,
    },
    {
      id: "clear-the-current-tab", title: "Clear the current tab",
      body: <>
        <p>After router startup, clear a URL in this tab with <code>window.RustJX?.clearPageCache("/blog/server-rendering-with-rust")</code> in browser code. This matches the exact path and query and ignores the fragment. Omit the argument to clear that tab’s entire page cache and its prefetches.</p>
      </>,
    },
  ],
  "deployment": [
    {
      id: "build-the-executable", title: "Build the executable",
      body: <>
        <p>Build the React bundles and compile the executable for your server’s platform.</p>
        <Code>{`cargo rustjx build
cargo build --locked --release`}</Code>
      </>,
    },
    {
      id: "run-the-binary", title: "Run the binary",
      body: <>
        <p>The CLI manages esbuild at build time. The executable embeds the server and browser bundles and the stylesheet. Copy <code>target/release/my-app</code> to your server and run it directly. The embedded JavaScript engine handles SSR.</p>
        <Code>{`RUSTJX_ADDR=0.0.0.0:3001 RUSTJX_PUBLIC_URL=https://blog.example.com ./my-app`}</Code>
      </>,
    },
    {
      id: "configure-the-public-origin", title: "Configure the public origin",
      body: <>
        <p>The server listens on <code>127.0.0.1:3000</code> by default. To set the host and port at build time, add this section to <code>.rustjx.config</code> alongside <code>Cargo.toml</code>.</p>
        <Code>{`[server]
host = "127.0.0.1"
port = 3001`}</Code>
        <p>At startup, <code>RUSTJX_ADDR</code> overrides the configured address. Set <code>RUSTJX_PUBLIC_URL</code> when binding to a wildcard address.</p>
      </>,
    },
  ],
};
