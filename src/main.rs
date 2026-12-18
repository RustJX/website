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
        .render(page.session_independent(), serde_json::json!({ "topicId": topic.id }), false)
        .await
}

async fn home(page: Page) -> Response {
    seo::entry("/")
        .render(
            page.session_independent(),
            serde_json::json!({ "ssrLoad": SSR_SUMMARY.as_ref(), "articles": blog::summaries().take(3).collect::<Vec<_>>() }),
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
    let mut app = brand_assets::mount(App::new("en", assets).with_v8_workers(1)?)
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
            "/assets/rustjx-0-2-3-measurements.zip",
            asset("application/zip", include_bytes!("../content/rustjx-0-2-3-measurements.zip")),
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
        .page("/", home)
        .page("/docs/{chapter}/{topic}", doc_topic);

    let benchmark_sources: &[(&str, &str, &[u8])] = &[
        ("results.json", "application/json", include_bytes!("../content/nextjs-16-5-go/results.json")),
        ("memory.json", "application/json", include_bytes!("../content/nextjs-16-5-go/memory.json")),
        ("bench.cjs", "text/plain; charset=utf-8", include_bytes!("../content/nextjs-16-5-go/bench.cjs")),
        ("fixture/route.go", "text/plain; charset=utf-8", include_bytes!("../content/nextjs-16-5-go/fixture/route.go")),
        ("fixture/route.ts", "text/plain; charset=utf-8", include_bytes!("../content/nextjs-16-5-go/fixture/route.ts")),
    ];
    for &(name, mime, bytes) in benchmark_sources {
        app = app.api(&format!("/assets/nextjs-16-5-go/{name}"), asset(mime, bytes));
    }

    macro_rules! handler_artifact {
        ($name:literal, $mime:literal) => {
            app = app.api(
                concat!("/assets/json-handlers/", $name),
                asset($mime, include_bytes!(concat!("../content/json-handlers/", $name))),
            )
        };
    }
    handler_artifact!("results.json", "application/json");
    handler_artifact!("historical.json", "application/json");
    handler_artifact!("chart-data.json", "application/json");
    handler_artifact!("preflight.json", "application/json");
    handler_artifact!("rounds.json", "application/json");
    handler_artifact!("memory.json", "application/json");
    handler_artifact!("environment.txt", "text/plain; charset=utf-8");
    handler_artifact!("REPRODUCE.md", "text/plain; charset=utf-8");
    handler_artifact!("bench.cjs", "text/plain; charset=utf-8");
    handler_artifact!("fixture/route.go", "text/plain; charset=utf-8");
    handler_artifact!("fixture/route.ts", "text/plain; charset=utf-8");
    handler_artifact!("fixture/route.rs", "text/plain; charset=utf-8");

    app = app
        .api(
            "/assets/server-only/runs.json",
            asset("application/json", include_bytes!("../content/server-only/runs.json")),
        )
        .api(
            "/assets/auth-db/results.json",
            asset("application/json", include_bytes!("../content/auth-db/results.json")),
        )
        .api(
            "/assets/auth-db/measurements.zip",
            asset("application/zip", include_bytes!("../content/auth-db/measurements.zip")),
        );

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
        item.path != "/" && item.path != "/blog" &&
            (item.path.matches('/').count() == 1 || item.path.starts_with("/benchmarks/"))
    }) {
        app = app.page(&info.path, move |page: Page| info.render(page.session_independent(), (), false));
    }
    seo::mount(app).serve_at("127.0.0.1:3002")
}
