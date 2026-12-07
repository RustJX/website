import { type ReactElement, useLayoutEffect, useRef, useState } from "react";
import chapters from "./catalog.json";
import { pages } from "./topics";

const sidebarKey = "rustjx.docs.sidebar";

function Sidebar({ topicId }: { topicId?: string }) {
  const chapter = pages.find(page => page.id === topicId)?.chapter.slug;
  const initialChapter = useRef(chapter);
  const tree = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(true);

  useLayoutEffect(() => {
    const nav = tree.current!;
    const groups = Array.from(nav.querySelectorAll<HTMLDetailsElement>(".doc-group"));
    let top = 0;
    try {
      const saved = JSON.parse(sessionStorage.getItem(sidebarKey) ?? "null");
      if (saved && Array.isArray(saved.groups) && Number.isFinite(saved.top)) {
        for (const group of groups) group.open = saved.groups.includes(group.dataset.chapter);
        top = saved.top;
      }
    } catch { /* The menu also works with browser storage disabled. */ }

    const currentGroup = groups.find(group => group.dataset.chapter === initialChapter.current);
    if (currentGroup) currentGroup.open = true;
    nav.scrollTop = top;

    function save() {
      if (nav.clientHeight > 0) top = nav.scrollTop;
      try {
        sessionStorage.setItem(sidebarKey, JSON.stringify({
          top,
          groups: groups.filter(group => group.open).map(group => group.dataset.chapter),
        }));
      } catch { /* Navigation remains available without persistence. */ }
    }
    nav.addEventListener("scroll", save, { passive: true });
    nav.addEventListener("toggle", save, true);
    window.addEventListener("pagehide", save);
    return () => {
      nav.removeEventListener("scroll", save);
      nav.removeEventListener("toggle", save, true);
      window.removeEventListener("pagehide", save);
    };
  }, []);

  useLayoutEffect(() => {
    const group = tree.current?.querySelector<HTMLDetailsElement>(`[data-chapter="${chapter}"]`);
    if (group) group.open = true;
  }, [chapter]);

  return <aside className="doc-library">
    <div className="doc-rail-title">Documentation</div>
    <button className="doc-menu-toggle" type="button" aria-controls="doc-topics" aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}>Browse documentation</button>
    <nav ref={tree} id="doc-topics" className="doc-tree" aria-label="Documentation topics" tabIndex={0}>
      <a data-rustjx-link className="doc-overview" href="/docs" aria-current={!topicId ? "page" : undefined}>Overview</a>
      {chapters.map(chapter => <details className="doc-group" key={chapter.slug} data-chapter={chapter.slug} open={chapter.slug === "getting-started" || chapter.slug === initialChapter.current}>
        <summary className="doc-group-title">{chapter.title}</summary>
        <div className="doc-topics">
          {pages.filter(page => page.chapter === chapter).map(page =>
            <a data-rustjx-link className="doc-topic" key={page.id} href={page.href} aria-current={page.id === topicId ? "page" : undefined}>{page.title}</a>
          )}
        </div>
      </details>)}
    </nav>
  </aside>;
}

export default function DocsLayout({ children }: { children: ReactElement<{ topicId?: string }> }) {
  return <div className="doc-shell"><div className="doc-grid">
    <Sidebar topicId={children.props.topicId} />
    {children}
  </div></div>;
}
