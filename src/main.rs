mod blog;
#[path = "../media/site-shell/assets.rs"]
mod brand_assets;
mod seo;

use axum::{extract::Path, http::header, response::Response, routing::get};
use rustjx::{App, Page, RedirectKind};
use serde::{Deserialize, Serialize};
use std::sync::LazyLock;

#[derive(Deserialize)]
struct DocChapter {
    slug: String,
    topics: Vec<DocTopic>,
}

#[derive(Deserialize)]
struct DocTopic {
    id: String,
    slug: String,
}

static DOCS: LazyLock<Vec<DocChapter>> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../app/docs/catalog.json"))
        .expect("valid documentation catalog")
});

const SSR_REPORT: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/ssr-load-results.json"));

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct SsrLoadSummary {
    date: String,
    round_count: u32,
    seconds: u32,
    summary: Vec<serde_json::Value>,
}

static SSR_SUMMARY: LazyLock<Option<SsrLoadSummary>> = LazyLock::new(|| {
    (!SSR_REPORT.is_empty())
        .then(|| serde_json::from_slice(SSR_REPORT).expect("valid SSR load report"))
});

async fn doc_topic(page: Page, Path((category, slug)): Path<(String, String)>) -> Response {
    let topic = DOCS
        .iter()
        .find(|chapter| chapter.slug == category)
        .and_then(|chapter| chapter.topics.iter().find(|topic| topic.slug == slug));
    let Some(topic) = topic else {
        return page.not_found().await;
    };
    seo::entry(&format!("/docs/{category}/{slug}"))
        .render(page, serde_json::json!({ "topicId": topic.id }), false)
        .await
}

async fn home(page: Page) -> Response {
    seo::entry("/")
        .render(
            page,
            serde_json::json!({ "ssrLoad": SSR_SUMMARY.as_ref() }),
            false,
        )
        .await
}

fn asset(
    content_type: &'static str,
    bytes: &'static [u8],
) -> axum::routing::MethodRouter<rustjx::Site> {
    get(move || async move { ([(header::CONTENT_TYPE, content_type)], bytes) })
}

fn main() -> std::io::Result<()> {
    let assets = rustjx::assets!();
    // Initialize Boa's shared React symbols before request workers render concurrently.
    rustjx::render(
        assets.server,
        &serde_json::json!({ "view": "/", "props": null }),
    )
    .map_err(std::io::Error::other)?;
    let mut app = brand_assets::mount(App::new("en", assets))
        .page("/blog", blog::index)
        .page("/blog/{slug}", blog::article)
        .api("/api/posts/{slug}", get(blog::article_json))
        .redirect("/old-blog/{slug}", "/blog/{slug}", RedirectKind::Permanent)
        .api(
            "/assets/benchmark-results.json",
            asset(
                "application/json",
                include_bytes!("../app/benchmark-results.json"),
            ),
        )
        .api(
            "/assets/dynamic-ssr.json",
            asset("application/json", include_bytes!("../content/dynamic-ssr.json")),
        )
        .api(
            "/assets/dynamic-ssr.png",
            asset("image/png", include_bytes!("../media/dynamic-ssr.png")),
        )
        .api(
            "/assets/ssr-renderers.json",
            asset(
                "application/json",
                include_bytes!("../app/benchmarks/ssr-renderers.json"),
            ),
        )
        .api(
            "/assets/card-grain.png",
            asset("image/png", include_bytes!("../artwork/card-grain.png")),
        )
        .api(
            "/assets/request-stages.png",
            asset("image/png", include_bytes!("../artwork/request-stages.png")),
        )
        .api(
            "/assets/rustjx-black-logo.png",
            asset(
                "image/png",
                include_bytes!("../media/rustjx-black-logo.png"),
            ),
        )
        .api(
            "/assets/brandkit.jpeg",
            asset("image/jpeg", include_bytes!("../media/brandkit.jpeg")),
        )
        .api(
            "/assets/rustjx-license.txt",
            asset(
                "text/plain; charset=utf-8",
                include_bytes!("../vendor/rustjx/LICENSE"),
            ),
        )
        .page("/benchmarks/dynamic-ssr", |page: Page| async move {
            seo::entry("/benchmarks/dynamic-ssr").render(page, (), false).await
        })
        .page("/", home)
        .page("/docs/{chapter}/{topic}", doc_topic);

    if !SSR_REPORT.is_empty() {
        app = app.api(
            "/assets/ssr-load-results.json",
            asset("application/json", SSR_REPORT),
        );
    }

    for chapter in DOCS.iter() {
        let first = chapter
            .topics
            .first()
            .expect("a chapter has at least one topic");
        app = app.redirect(
            &format!("/docs/{}", chapter.slug),
            &format!("/docs/{}/{}", chapter.slug, first.slug),
            RedirectKind::Permanent,
        );
    }

    for info in seo::PAGES.iter().filter(|item| {
        item.path != "/" && item.path != "/blog" && item.path.matches('/').count() == 1
    }) {
        app = app.page(&info.path, move |page: Page| info.render(page, (), false));
    }
    seo::mount(app).serve_at("127.0.0.1:3002")
}
