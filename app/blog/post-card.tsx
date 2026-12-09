import articles from "../../content/blog/catalog.json";
import type { Post } from "./post";

export function PostMeta({ post }: { post: Post }) {
  return <div className="post-meta">
    <time dateTime={post.publishedOn}>{post.displayDate}</time>
    <span aria-hidden="true">·</span>
    <span>{post.readMinutes} min read</span>
  </div>;
}

export function PostTags({ tags }: { tags: string[] }) {
  return <div className="post-tags" aria-label="Hashtags">
    {tags.map(tag => <a key={tag} data-rustjx-link href={`/blog?tag=${encodeURIComponent(tag)}`}>#{tag}</a>)}
  </div>;
}

export function PostCover({ post }: { post: Post }) {
  return <div className="post-cover" data-category={post.category}>
    <span className="cover-category">{post.category}</span>
    <div className="cover-lines">{post.cover.map(line => <span key={line}>{line}</span>)}</div>
    {post.slug === articles[0]?.slug && <img src="/assets/rustjx-logo.svg" alt="" width="44" height="14" />}
  </div>;
}

export function PostCard({ post, featured = false, heading: Heading = "h2" }: {
  post: Post; featured?: boolean; heading?: "h2" | "h3";
}) {
  return <li className={featured ? "post-card featured-post" : "post-card"}>
    <a data-rustjx-link data-rustjx-prefetch href={`/blog/${post.slug}`}>
      <PostCover post={post} />
      <div className="post-caption">
        {featured && <span className="post-kicker">Latest article</span>}
        <Heading>{post.title}</Heading>
        <PostMeta post={post} />
        <p>{post.summary}</p>
        {featured && <span className="post-read">Read article <span aria-hidden="true">↗</span></span>}
      </div>
    </a>
    <PostTags tags={post.tags} />
  </li>;
}
