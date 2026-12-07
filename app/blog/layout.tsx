import { useState, type ReactNode } from "react";

export default function BlogLayout({ children }: { children: ReactNode }) {
  const [large, setLarge] = useState(false);
  return (
    <div className="container notebook spread">
      <nav aria-label="Blog">
        <a data-rustjx-link href="/blog">All posts</a>
        <button type="button" aria-pressed={large} onClick={() => setLarge(!large)}>
          Large text
        </button>
      </nav>
      <div className={large ? "reading large" : "reading"}>{children}</div>
    </div>
  );
}
