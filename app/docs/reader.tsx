import { useEffect, useState } from "react";
import { sections } from "./sections";
import { pages } from "./topics";

const introduction = [
  { id: "start-with-an-agent", title: "Start with an AI agent", body: <>
    <p>Copy the <a data-rustjx-link href="/docs/getting-started/ai-prompt">RustJX starter prompt</a> into your coding agent and describe the page you want in your own words. Your agent will set up the project, build your first page and give you a link to open it.</p>
  </> },
  { id: "runtime", title: "How RustJX works", body: <>
    <p>A request starts in a Rust handler. The handler loads data and passes it to a React page. RustJX runs that page in an embedded JavaScript engine and sends HTML to the browser.</p>
    <p>React hydrates the same component tree, so the first response already contains the page content and the browser can take over interactions.</p>
  </> },
  { id: "requirements", title: "What you’ll need", body: <>
    <p>Install stable Rust. The RustJX CLI prepares matching React packages and a standalone esbuild binary, then compiles your application. Run the new starter with cargo run.</p>
  </> },
  { id: "first-route", title: "Build your first route", body: <>
    <p>The <a data-rustjx-link href="/docs/getting-started/first-page">first page guide</a> takes you from an empty project to a rendered blog page. RustJX discovers the route from the TSX file. Add a Rust loader when the page needs server data, as shown in <a data-rustjx-link href="/docs/routing/routes">Pages and routes</a>.</p>
  </> },
];

export function DocsReader({ topicId }: { topicId?: string }) {
  const page = pages.find(item => item.id === topicId);
  const title = page?.title ?? "RustJX documentation";
  const displayed = page ? sections[page.id] : introduction;
  const [active, setActive] = useState(displayed[0].id);
  const next = pages[pages.findIndex(item => item.id === topicId) + 1];

  useEffect(() => {
    // Older links used a topic ID as a fragment on the overview or chapter URL.
    const legacy = pages.find(item => item.id === window.location.hash.slice(1));
    if (legacy && (!page || legacy.chapter === page.chapter)) {
      window.location.replace(legacy.href);
      return;
    }
    const headings = Array.from(document.querySelectorAll<HTMLElement>(".doc-article section[id]"));
    const trackSection = () => {
      const top = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 1;
      const current = headings.filter(heading => heading.getBoundingClientRect().top <= top).pop();
      const last = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const target = headings.find(heading => '#' + heading.id === window.location.hash);
      const visibleTarget = target && target.getBoundingClientRect().top < window.innerHeight;
      const atBottom = last && window.scrollY > 0;
      const selected = atBottom && visibleTarget ? target : atBottom ? headings[headings.length - 1] : current ?? headings[0];
      setActive(selected.id);
    };
    trackSection();
    window.addEventListener("scroll", trackSection, { passive: true });
    window.addEventListener("resize", trackSection);
    window.addEventListener("hashchange", trackSection);
    return () => {
      window.removeEventListener("scroll", trackSection);
      window.removeEventListener("resize", trackSection);
      window.removeEventListener("hashchange", trackSection);
    };
  }, [page]);

  const outline = <nav aria-label="On this page" className="doc-outline">
    {displayed.map(({ id, title }) => <a key={id} href={'#' + id} aria-current={active === id ? "location" : undefined}>{title}</a>)}
  </nav>;

  return <>
    <div className="doc-reading">
      <article className="doc-article">
        <header>
          <div className="doc-trail"><a data-rustjx-link href="/docs">Docs</a><span aria-hidden="true">/</span>{page?.chapter.title ?? "Overview"}</div>
          <h1>{title}</h1>
          <p className="doc-lead">{page?.description ?? "Build a React interface, handle requests in Rust and ship one executable."}</p>
        </header>
        <details className="doc-mobile-outline"><summary>On this page</summary>{outline}</details>
        {displayed.map(({ id, title, body }) => <section key={id} id={id}><h2>{title}</h2>{body}</section>)}
        {next && <a data-rustjx-link className="doc-next" href={next.href}><span>Next page<strong>{next.title}</strong></span><span aria-hidden="true">→</span></a>}
      </article>
    </div>
    <aside className="doc-index"><div className="doc-rail-title">On this page</div>{outline}</aside>
  </>;
}
