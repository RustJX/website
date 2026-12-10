use axum::{
    http::{Uri, header},
    response::{IntoResponse, Response},
    routing::get,
};
use rustjx::{App, Metadata, Page};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{fmt::Write, sync::LazyLock};

const REPO: &str = "https://github.com/RustJX/rustjx";
const PREVIEWS: &[(&str, &[u8])] = include!(concat!(env!("OUT_DIR"), "/social.rs"));
static ORIGIN: LazyLock<String> = LazyLock::new(|| {
    let uri: Uri = std::env::var("RUSTJX_PUBLIC_URL")
        .unwrap_or_else(|_| "https://rustjx.com".into())
        .parse()
        .expect("valid RUSTJX_PUBLIC_URL");
    format!(
        "{}://{}",
        uri.scheme_str().expect("public URL scheme"),
        uri.authority().expect("public URL host")
    )
});

#[derive(Deserialize)]
pub struct Entry {
    pub path: String,
    title: String,
    description: String,
    image: String,
    section: Option<String>,
    tags: Option<Vec<String>>,
}

pub static PAGES: LazyLock<Vec<Entry>> = LazyLock::new(|| {
    serde_json::from_str(include_str!(concat!(env!("OUT_DIR"), "/search-pages.json")))
        .expect("valid search catalog")
});

pub(crate) fn absolute(path: &str) -> String {
    format!("{}{path}", *ORIGIN)
}

pub fn entry(path: &str) -> &'static Entry {
    PAGES
        .iter()
        .find(|item| item.path == path)
        .expect("registered page in search catalog")
}

impl Entry {
    fn graph(&self, url: &str, image: &str) -> Value {
        let home = absolute("/");
        let org = json!({"@id": absolute("/#organization")});
        let site = json!({"@id": absolute("/#website")});
        let mut page = json!({"@id": url, "url": url, "@type": "WebPage", "name": self.title,
            "description": self.description, "inLanguage": "en", "isPartOf": site, "image": image});
        let mut nodes = Vec::new();
        if self.path == "/" {
            page["mainEntity"] = json!({"@id": absolute("/#framework")});
            nodes.push(json!({"@type": "Organization", "@id": org["@id"], "name": "RustJX", "url": home,
                "logo": absolute("/assets/rustjx-logo.svg"), "sameAs": ["https://github.com/RustJX","https://x.com/rustjxdev","https://bsky.app/profile/rustjx.com"]}));
            nodes.push(json!({"@type":"WebSite","@id": site["@id"], "name":"RustJX", "url": home, "publisher":org}));
            nodes.push(json!({"@type":"SoftwareSourceCode", "@id": absolute("/#framework"), "name":"RustJX",
                "description": self.description, "codeRepository": REPO, "programmingLanguage":["Rust","TypeScript"],
                "license":"https://opensource.org/license/mit", "url":home}));
        } else {
            let mut crumbs = vec![("RustJX", home)];
            let parent = if self.path.starts_with("/blog/") {
                Some(("/blog", "Blog"))
            } else if self.path.starts_with("/docs/") {
                Some(("/docs", "Documentation"))
            } else {
                None
            };
            if let Some((path, label)) = parent {
                crumbs.push((label, absolute(path)));
            }
            crumbs.push((&self.title, url.to_string()));
            let items: Vec<_> = crumbs.iter().enumerate().map(|(i, (name, target))|
                json!({"@type":"ListItem","position":i+1,"name":name,"item":target})).collect();
            page["breadcrumb"] = json!({"@id":format!("{url}#breadcrumbs")});
            nodes.push(json!({"@type":"BreadcrumbList","@id":format!("{url}#breadcrumbs"),"itemListElement":items}));
            if parent.is_some() {
                let mut article = json!({"@type": if self.tags.is_some() {"BlogPosting"} else {"TechArticle"},
                    "@id":format!("{url}#article"), "headline":self.title, "description":self.description,
                    "inLanguage":"en", "image":image,"articleSection":self.section,"mainEntityOfPage":{"@id":url},
                    "publisher":{"@type":"Organization","@id":org["@id"],"name":"RustJX","url":absolute("/")}});
                if let Some(tags) = &self.tags {
                    article["keywords"] = json!(tags);
                }
                page["mainEntity"] = json!({"@id":article["@id"]});
                nodes.push(article);
            } else if matches!(self.path.as_str(), "/docs" | "/blog" | "/changelog") {
                page["@type"] = json!("CollectionPage");
            }
        }
        nodes.push(page);
        json!({"@context":"https://schema.org","@graph": nodes})
    }

    pub async fn render(
        &self,
        page: Page,
        props: impl Serialize + Send + 'static,
        filtered: bool,
    ) -> Response {
        let url = absolute(&self.path);
        let image = absolute(&self.image);
        let kind = if self.tags.is_some() || self.path.starts_with("/docs/") {
            "article"
        } else {
            "website"
        };
        let metadata = Metadata {
            title: Some(if self.path == "/" {
                format!("RustJX — {}", self.title)
            } else {
                format!("{} · RustJX", self.title)
            }),
            description: Some(self.description.clone()),
            og_title: Some(self.title.clone()),
            og_image: Some(image.clone()),
            canonical: Some(url.clone()),
            robots: Some(
                if filtered {
                    "noindex,follow"
                } else {
                    "max-image-preview:large"
                }
                .into(),
            ),
            ..Default::default()
        };
        page.favicon("/favicon.png", "image/png", 192)
            .meta_name("color-scheme", "dark")
            .meta_property("og:type", kind)
            .meta_property("og:site_name", "RustJX")
            .meta_property("og:image:width", "1200")
            .meta_property("og:image:height", "630")
            .meta_property("og:image:type", "image/png")
            .meta_property("og:image:alt", &self.title)
            .meta_name("twitter:card", "summary_large_image")
            .meta_name("twitter:site", "@rustjxdev")
            .meta_name("twitter:image:alt", &self.title)
            .meta_name("twitter:title", &self.title)
            .meta_name("twitter:description", &self.description)
            .meta_name("twitter:image", &image)
            .json_ld(&self.graph(&url, &image))
            .render(props, metadata)
            .await
    }
}

async fn robots() -> impl IntoResponse {
    (
        [(header::CONTENT_TYPE, "text/plain; charset=utf-8")],
        format!(
            "User-agent: *\nAllow: /\n\nSitemap: {}\n",
            absolute("/sitemap.xml")
        ),
    )
}

async fn sitemap() -> impl IntoResponse {
    let mut xml = String::from(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n",
    );
    for page in PAGES.iter() {
        let loc = absolute(&page.path).replace('&', "&amp;");
        writeln!(xml, "<url><loc>{loc}</loc></url>").unwrap();
    }
    xml.push_str("</urlset>\n");
    (
        [(header::CONTENT_TYPE, "application/xml; charset=utf-8")],
        xml,
    )
}

async fn llms() -> impl IntoResponse {
    let mut index = format!(
        "# RustJX\n\n> {}\n\n## Documentation\n\n",
        entry("/").description
    );
    for item in PAGES
        .iter()
        .filter(|p| p.path == "/docs" || p.path.starts_with("/docs/"))
    {
        writeln!(
            index,
            "- [{}]({}): {}",
            item.title,
            absolute(&item.path),
            item.description
        )
        .unwrap();
    }
    writeln!(index, "\n## Project\n\n- [Release notes]({})\n- [Source code]({REPO})\n- [Rust crate](https://crates.io/crates/rustjx)", absolute("/changelog")).unwrap();
    index.push_str("\n## Optional\n\n");
    for item in PAGES.iter().filter(|p| p.tags.is_some()) {
        writeln!(
            index,
            "- [{}]({}): {}",
            item.title,
            absolute(&item.path),
            item.description
        )
        .unwrap();
    }
    ([(header::CONTENT_TYPE, "text/plain; charset=utf-8")], index)
}

pub fn mount(mut app: App) -> App {
    for &(path, bytes) in PREVIEWS {
        app = app.api(path, super::asset("image/png", bytes));
    }
    app.api("/robots.txt", get(robots))
        .api("/sitemap.xml", get(sitemap))
        .api("/llms.txt", get(llms))
}
