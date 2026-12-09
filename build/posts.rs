use crate::Result;
use serde::{Deserialize, Serialize};
use std::{
    collections::{BTreeMap, BTreeSet},
    fs,
    io::Write,
    path::{Path, PathBuf},
    process::{Command, Stdio},
};
use time::{Date, macros::format_description};

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Article {
    pub slug: String,
    pub title: String,
    pub summary: String,
    pub category: String,
    pub tags: Vec<String>,
    cover: Vec<String>,
    published_on: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Post<'a> {
    #[serde(flatten)]
    article: &'a Article,
    display_date: String,
    read_minutes: usize,
    paragraphs: Vec<String>,
    html: String,
}

fn render(path: &Path, out: &Path) -> Result<String> {
    let source = fs::read_to_string(path)?;
    let module = textlane::Processor::new()
        .with(textlane::md::Parse::default())
        .with(textlane::md::Mdx::default())
        .with(textlane::md::ToHtml::default())
        .with(textlane::mdx::Compile::default())
        .freeze()?
        .process(&source)
        .map_err(|e| format!("{}: {e}", path.display()))?
        .value;
    let root = std::env::current_dir()?;
    let directory = path.parent().unwrap();
    let metafile = out.join("mdx-inputs.json");
    let bundle = out.join("mdx-render.js");
    let mut child = Command::new(std::env::var_os("CARGO").unwrap_or_else(|| "cargo".into()))
        .current_dir(directory)
        .args([
            "rustjx",
            "esbuild",
            "--bundle",
            "--minify",
            "--format=iife",
            "--platform=browser",
            "--jsx=automatic",
            "--target=es2020",
            "--global-name=RustJXArticle",
            "--define:process.env.NODE_ENV=\"production\"",
        ])
        .arg(format!(
            "--sourcefile={}",
            path.file_name().unwrap().to_string_lossy()
        ))
        .arg(format!(
            "--inject:{}",
            root.join("build/mdx-render.js").display()
        ))
        .arg(format!(
            "--alias:react-dom/server={}",
            root.join("node_modules/react-dom/cjs/react-dom-server-legacy.browser.production.js")
                .display()
        ))
        .arg(format!("--metafile={}", metafile.display()))
        .arg(format!("--outfile={}", bundle.display()))
        .arg("--log-level=warning")
        .stdin(Stdio::piped())
        .spawn()?;
    let write = child.stdin.take().unwrap().write_all(module.as_bytes());
    let status = child.wait()?;
    if !status.success() {
        return Err(format!("{}: esbuild failed", path.display()).into());
    }
    write?;
    #[derive(Deserialize)]
    struct Inputs {
        inputs: BTreeMap<String, serde::de::IgnoredAny>,
    }
    let inputs: Inputs = serde_json::from_slice(&fs::read(metafile)?)?;
    for input in inputs.inputs.keys() {
        let input = directory.join(input);
        if input.is_file() {
            println!("cargo:rerun-if-changed={}", input.display());
        }
    }
    Ok(rustjx::render(&fs::read_to_string(bundle)?, &())?.html)
}

pub fn compile(out: &Path) -> Result<Vec<Article>> {
    let dir = Path::new("content/blog");
    let articles: Vec<Article> = serde_json::from_slice(&fs::read(dir.join("catalog.json"))?)?;
    let mut files = BTreeMap::<String, PathBuf>::new();
    for entry in fs::read_dir(dir)? {
        let path = entry?.path();
        if path.extension().and_then(|s| s.to_str()) != Some("mdx") {
            continue;
        }
        let stem = path
            .file_stem()
            .and_then(|s| s.to_str())
            .ok_or("Invalid MDX filename")?;
        let slug = stem
            .split_once('-')
            .filter(|(n, _)| !n.is_empty() && n.bytes().all(|b| b.is_ascii_digit()))
            .map_or(stem, |(_, s)| s);
        if files.insert(slug.to_owned(), path).is_some() {
            return Err(format!("Duplicate MDX slug in {}", dir.display()).into());
        }
    }
    let mut posts = Vec::new();
    let paragraph = scraper::Selector::parse("p").unwrap();
    for article in &articles {
        let path = files
            .remove(&article.slug)
            .ok_or_else(|| format!("Missing or duplicate article {}", article.slug))?;
        let valid_tag = |s: &str| {
            s.split('-').all(|part| {
                !part.is_empty()
                    && part
                        .bytes()
                        .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit())
            })
        };
        if article.title.is_empty()
            || article.summary.is_empty()
            || article.category.is_empty()
            || article.cover.is_empty()
            || article.tags.is_empty()
            || !article.tags.iter().all(|s| valid_tag(s))
            || article.tags.iter().collect::<BTreeSet<_>>().len() != article.tags.len()
        {
            return Err(format!("Invalid metadata for {}", path.display()).into());
        }
        let date = Date::parse(
            &article.published_on,
            format_description!("[year]-[month]-[day]"),
        )?;
        let html = render(&path, out)?;
        let document = scraper::Html::parse_fragment(&html);
        let paragraphs = document
            .select(&paragraph)
            .map(|p| p.text().collect::<String>())
            .collect();
        let body = document.root_element().text().collect::<String>();
        let words = body.split_whitespace().count() + article.summary.split_whitespace().count();
        posts.push(Post {
            article,
            display_date: format!("{} {}, {}", date.month(), date.day(), date.year()),
            read_minutes: words.div_ceil(200).max(1),
            paragraphs,
            html,
        });
    }
    if !files.is_empty() {
        return Err(format!("Unlisted MDX articles: {:?}", files.keys()).into());
    }
    fs::write(out.join("posts.json"), serde_json::to_vec(&posts)?)?;
    Ok(articles)
}
