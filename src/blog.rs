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
#[serde(rename_all = "camelCase")]
pub struct PostSummary {
    slug: String,
    title: String,
    summary: String,
    category: String,
    cover: Vec<String>,
    tags: Vec<String>,
    published_on: String,
    display_date: String,
    read_minutes: usize,
}

#[derive(Deserialize, Serialize)]
struct Post {
    #[serde(flatten)]
    card: PostSummary,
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

pub fn summaries() -> impl Iterator<Item = &'static PostSummary> {
    POSTS.iter().map(|post| &post.card)
}

pub async fn index(page: Page, Query(filters): Query<Filters>) -> Response {
    let posts: Vec<_> = summaries().collect();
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
    let Some(post) = POSTS.iter().find(|post| post.card.slug == slug) else {
        return page.not_found().await;
    };
    let related: Vec<_> = summaries()
        .filter(|item| item.slug != slug)
        .map(|item| json!({ "slug": item.slug, "title": item.title }))
        .collect();
    let path = format!("/blog/{slug}");
    crate::seo::entry(&path)
        .render(
            page.session_independent().client_cache(Duration::from_secs(300)),
            json!({
                "post": post.card, "html": post.html, "related": related,
                "shareUrl": crate::seo::absolute(&path),
            }),
            false,
        )
        .await
}

pub async fn article_json(Path(slug): Path<String>) -> Response {
    match POSTS.iter().find(|post| post.card.slug == slug) {
        Some(post) => Json(post).into_response(),
        None => (
            StatusCode::NOT_FOUND,
            Json(json!({ "error": "Post not found" })),
        )
            .into_response(),
    }
}
