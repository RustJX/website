use axum::{
    Json,
    extract::{Path, Query},
    http::StatusCode,
    response::{IntoResponse, Response},
};
use rustjx::Page;
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::{sync::LazyLock, time::Duration};

#[derive(Deserialize, Serialize)]
struct Post {
    slug: String,
    title: String,
    summary: String,
    category: String,
    cover: Vec<String>,
    tags: Vec<String>,
    paragraphs: Vec<String>,
    html: String,
}

static POSTS: LazyLock<Vec<Post>> = LazyLock::new(|| {
    serde_json::from_str(include_str!(concat!(env!("OUT_DIR"), "/posts.json")))
        .expect("valid compiled MDX articles")
});

#[derive(Deserialize, Serialize)]
pub struct Filters {
    category: Option<String>,
    tag: Option<String>,
}

pub async fn index(page: Page, Query(filters): Query<Filters>) -> Response {
    let posts: Vec<_> = POSTS
        .iter()
        .map(|post| {
            json!({
                "slug": post.slug, "title": post.title, "summary": post.summary, "category": post.category, "cover": post.cover, "tags": post.tags,
            })
        })
        .collect();
    let filtered = filters.category.is_some() || filters.tag.is_some();
    crate::seo::entry("/blog")
        .render(
            page.session_independent(),
            json!({ "posts": posts, "filters": filters }),
            filtered,
        )
        .await
}

pub async fn article(page: Page, Path(slug): Path<String>) -> Response {
    let Some(post) = POSTS.iter().find(|post| post.slug == slug) else {
        return page.not_found().await;
    };
    let related: Vec<_> = POSTS
        .iter()
        .filter(|item| item.slug != post.slug)
        .map(|item| json!({ "slug": item.slug, "title": item.title }))
        .collect();
    crate::seo::entry(&format!("/blog/{slug}")).render(
        page.session_independent().client_cache(Duration::from_secs(300)),json!({
            "post": { "slug": post.slug, "title": post.title, "summary": post.summary, "category": post.category, "cover": post.cover, "tags": post.tags, "html": post.html },
            "related": related,
        }), false)
        .await
}

pub async fn article_json(Path(slug): Path<String>) -> Response {
    match POSTS.iter().find(|post| post.slug == slug) {
        Some(post) => Json(post).into_response(),
        None => (
            StatusCode::NOT_FOUND,
            Json(json!({ "error": "Post not found" })),
        )
            .into_response(),
    }
}
