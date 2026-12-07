import { useState } from "react";
import { PostCard } from "./post-card";
import type { Post } from "./post";

type Filters = { category: string | null; tag: string | null };

export default function Index({ posts, filters }: { posts: Post[]; filters: Filters }) {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const categories = [...new Set(posts.map(post => post.category))];
  const filtered = Boolean(filters.category || filters.tag || terms.length);
  const matches = posts.filter(post => {
    if (filters.category && post.category !== filters.category) return false;
    if (filters.tag && !post.tags.includes(filters.tag)) return false;
    const text = [post.category, post.title, post.summary, ...post.tags.map(tag => "#" + tag)].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  });
  return <section className="post-index">
    <h1>Blog</h1>
    <nav className="category-nav" aria-label="Blog categories">
      <a data-rustjx-link href="/blog" aria-current={!filters.category && !filters.tag ? "page" : undefined}>All</a>
      {categories.map(category => <a key={category} data-rustjx-link href={`/blog?category=${encodeURIComponent(category)}`}
        aria-current={filters.category === category ? "page" : undefined}>{category}</a>)}
    </nav>
    {filters.tag && <a className="active-tag" href="/blog" data-rustjx-link aria-label={`Clear hashtag #${filters.tag}`}>#{filters.tag} ×</a>}
    <div className="post-search" role="search">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="10" cy="10" r="6.5" /><path d="m15 15 6 6" />
      </svg>
      <input type="search" aria-label="Search articles" placeholder="Search articles…" value={query}
        onChange={event => setQuery(event.currentTarget.value)} />
      {query && <button type="button" onClick={() => setQuery("")}>Clear</button>}
    </div>
    <p className="search-status" role="status">{filtered &&
      (matches.length ? matches.length + (matches.length === 1 ? " article" : " articles") : "No articles found.")}</p>
    <ul className="contents post-grid">{matches.map(post =>
      <PostCard key={post.slug} post={post} featured={!filtered && post === posts[0]} />
    )}</ul>
  </section>;
}
