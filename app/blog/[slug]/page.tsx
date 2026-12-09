import { PostCover, PostMeta, PostTags } from "../post-card";
import type { Post } from "../post";

type ArticleProps = {
  post: Post;
  html: string;
  shareUrl: string;
  related: Pick<Post, "slug" | "title">[];
};

export default function Article({ post, html, shareUrl, related }: ArticleProps) {
  const url = encodeURIComponent(shareUrl);
  const title = encodeURIComponent(post.title);
  return (
    <article>
      <PostCover post={post} />
      <h1>{post.title}</h1>
      <PostMeta post={post} />
      <PostTags tags={post.tags} />
      <p className="lead">{post.summary}</p>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <nav className="post-share" aria-label="Share this article">
        <span>Share</span>
        <a href={`https://twitter.com/intent/tweet?text=${title}&url=${url}`} target="_blank" rel="noopener noreferrer">X</a>
        <a href={`https://bsky.app/intent/compose?text=${title}%20${url}`} target="_blank" rel="noopener noreferrer">Bluesky</a>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </nav>
      {related.length > 0 && (
        <aside aria-label="Related posts">
          <h2>Related posts</h2>
          <ul>{related.map(item => (
            <li key={item.slug}><a data-rustjx-link data-rustjx-prefetch href={`/blog/${item.slug}`}>{item.title}</a></li>
          ))}</ul>
        </aside>
      )}
    </article>
  );
}
