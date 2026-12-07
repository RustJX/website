import { PostCover, PostTags } from "../post-card";
import type { Post } from "../post";

type ArticleProps = {
  post: Post & { html: string };
  related: Pick<Post, "slug" | "title">[];
};

export default function Article({ post, related }: ArticleProps) {
  return (
    <article>
      <PostCover post={post} />
      <h1>{post.title}</h1>
      <PostTags tags={post.tags} />
      <p className="lead">{post.summary}</p>
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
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
