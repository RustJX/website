import type { ReactNode } from "react";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container notebook spread">
      <nav aria-label="Blog">
        <a data-rustjx-link href="/blog">All posts</a>
      </nav>
      <div className="reading">{children}</div>
    </div>
  );
}
