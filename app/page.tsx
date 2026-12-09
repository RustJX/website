import { useEffect, useRef, useState } from "react";
import { SsrLoad, type SsrLoadSummary } from "./ssr-load";
import { Benchmarks } from "./benchmarks";
import { CardWave, useCardWaveEnabled } from "./card-wave";
import { FrameworkFeatures } from "./framework-features";
import { PostCard } from "./blog/post-card";
import type { Post } from "./blog/post";
import { BuildMark } from "./build-mark";

const features = [
  {
    letter: "r", rotation: 25, viewBox: "0 0 286 280",
    stage: "Request", title: "Rust handlers", href: "/docs/routing/routes",
    copy: "Define routes in Rust. Serve HTML, return JSON, redirect a request, or send a custom 404 from the same server.",
  },
  {
    letter: "j", rotation: 140, viewBox: "229 0 262 280",
    stage: "HTML response", title: "Server rendering", href: "/docs/getting-started/rendering#render-the-initial-html",
    copy: "Rust runs your React component in an embedded JavaScript engine. The first HTML response includes the page title and content.",
  },
  {
    letter: "x", rotation: -40, viewBox: "516 0 376 280",
    stage: "Browser", title: "Client hydration", href: "/docs/getting-started/rendering#hydrate-in-the-browser",
    copy: "React uses the same data and component tree to hydrate the page. Buttons and forms respond to input as soon as hydration finishes.",
  },
];

const snippets = [
  {
    label: "Rust handler", file: "app/blog/[slug]/page.rs",
    lines: [
      <><span className="tsx-keyword">pub(super) async fn</span> <span className="tsx-function">load</span>(</>,
      '    page: Page, Path(slug): Path<String>,',
      ') -> Response {',
      <>    <span className="tsx-keyword">let Some</span>(post) = posts::find(&amp;slug) <span className="tsx-keyword">else</span> {'{'}</>,
      '        return page.not_found().await;',
      '    };',
      '    let meta = Metadata::title(post.title);',
      <>    page.render(json!({'{'} <span className="tsx-string">"post"</span>: post {'}'}), meta).await</>,
      '}',
    ],
  },
  {
    label: "React page", file: "app/blog/[slug]/page.tsx",
    lines: [
      <><span className="tsx-keyword">type</span> <span className="tsx-type">Props</span> = {'{'} post: {'{'} title: string {'}'} {'}'};</>,
      '',
      <><span className="tsx-keyword">export default function</span> <span className="tsx-function">Article</span>({'{ post }'}: Props) {'{'}</>,
      <>    <span className="tsx-keyword">return</span> <span className="tsx-tag">{'<h1>'}</span>{'{post.title}'}<span className="tsx-tag">{'</h1>'}</span>;</>,
      '}',
    ],
  },
];
const startCommand = "cargo install cargo-rustjx --locked && cargo rustjx new";

function StartCommand() {
  const code = useRef<HTMLElement>(null);
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(startCommand);
      setFeedback("Copied");
    } catch {
      const selection = window.getSelection();
      if (code.current && selection) {
        const range = document.createRange();
        range.selectNodeContents(code.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setFeedback("Copy manually");
    }
  }

  return <div className="start-command">
    <code ref={code}>{startCommand}</code>
    <button type="button" onClick={copyCommand} aria-label="Copy starter command" title="Copy starter command">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {feedback === "Copied" ? <path d="m5 12 4 4L19 6" /> : <>
          <rect x="8" y="8" width="12" height="13" rx="2" />
          <path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2" />
        </>}
      </svg>
    </button>
    <span className="copy-status" role="status" data-error={feedback === "Copy manually" || undefined}>{feedback}</span>
  </div>;
}

function Example() {
  const [selected, select] = useState(0);
  const snippet = snippets[selected];
  return <section id="example" className="example container" aria-labelledby="example-title">
    <div>
      <h2 id="example-title">From a Rust handler to HTML</h2>
      <p>A reader opens <code>/blog/hello-rust</code>. Rust looks up the post by its slug
        and passes it to the React page. The first HTML response already contains the title.</p>
      <a className="textlink" data-rustjx-link href="/docs/routing/routes#read-a-route-parameter">
        Read the routing guide <span aria-hidden="true">→</span>
      </a>
    </div>
    <div className="editor">
      <div className="editor-request"><span>GET</span><code>/blog/hello-rust</code></div>
      <div className="filebar" role="group" aria-label="Request source files">
        {snippets.map(({ label }, i) => <button key={label} type="button" aria-pressed={i === selected}
          onClick={() => select(i)}>{label}</button>)}
      </div>
      <div className="editor-path"><span aria-hidden="true">‹›</span>{snippet.file}</div>
      <pre tabIndex={0} aria-label={snippet.file}><code>{snippet.lines.map((line, i) =>
        <span className="editor-line" key={i}><span className="line-number" aria-hidden="true">{i + 1}</span>{line}{i + 1 < snippet.lines.length ? "\n" : ""}</span>
      )}</code></pre>
      <div className="editor-response">
        <span>Rendered HTML</span>
        <code><span className="tsx-tag">{'<h1>'}</span>Hello Rust<span className="tsx-tag">{'</h1>'}</span></code>
      </div>
    </div>
  </section>;
}
export default function Home({ ssrLoad, articles }: { articles: Post[]; ssrLoad?: SsrLoadSummary | null }) {
  const showWave = useCardWaveEnabled();
  return <>
    <section className="landing-hero" aria-labelledby="landing-title">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="container landing-intro">
        <BuildMark placement="hero" />
        <h1 id="landing-title">A Rust framework for server-rendered React.</h1>
        <p>Write your UI in TSX, handle requests in Rust, and deploy the whole app as a single native binary.</p>
        <StartCommand />
        <div className="landing-actions">
          <a data-rustjx-link className="button primary" href="/docs/getting-started/first-page">Build your first page <span aria-hidden="true">→</span></a>
          <a className="landing-example" href="#example">See a RustJX request</a>
        </div>
      </div>
    </section>
    <section className="architecture container" id="architecture"><h2>From request to browser.</h2>
      <ol className="features">
        {features.map(({ stage, title, copy, href, letter, viewBox, rotation }) => (
          <li key={stage}>
            <a className="feature-card" data-rustjx-link href={href} aria-label={title}>
              <div className="feature-cover">
                {showWave && <CardWave rotation={rotation} />}
                <span>{stage}</span>
                <svg className="feature-letter" viewBox={viewBox} preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
                  <use href={`/assets/rustjx-logo.svg#letter-${letter}`} />
                </svg>
              </div>
              <div className="feature-body">
                <h3>{title}</h3>
                <p>{copy}</p>
                <span className="feature-arrow" aria-hidden="true">→</span>
              </div>
            </a>
          </li>
        ))}
      </ol>
    </section>
    <FrameworkFeatures showWave={showWave} />
    <Example />
    <Benchmarks />
    {ssrLoad && <SsrLoad {...ssrLoad} />}
    <section className="latest-posts container" aria-labelledby="latest-title" id="latest-posts">
      <header><h2 id="latest-title">Latest articles</h2><a className="textlink" data-rustjx-link href="/blog">All posts <span aria-hidden="true">→</span></a></header>
      <ul className="post-grid">{articles.map(post =>
        <PostCard key={post.slug} post={post} heading="h3" />
      )}</ul>
    </section>
    <section className="build-cta container" id="start-building" aria-labelledby="build-title">
      <div>
        <h2 id="build-title">Start building with RJX</h2>
        <p>Create a project and serve your first React page from Rust.</p>
        <a data-rustjx-link className="button primary" href="/docs/getting-started/first-page">
          Build your first page <span aria-hidden="true">→</span>
        </a>
      </div>
      <BuildMark />
    </section>
  </>;
}
