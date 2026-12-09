#[path = "build/posts.rs"]
mod posts;
#[path = "build/social.rs"]
mod social;

use std::{env, fs, io, path::PathBuf};
type Result<T> = std::result::Result<T, Box<dyn std::error::Error>>;

fn main() -> Result<()> {
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap());
    for input in [
        "build",
        "content/blog",
        "content/pages.json",
        "app/docs/catalog.json",
        "fonts/geist-latin-wght-normal.woff2",
        "media/rustjx-logo.svg",
        "package-lock.json",
    ] {
        println!("cargo:rerun-if-changed={input}");
    }
    let articles = posts::compile(&out)?;
    social::generate(&articles, &out)?;

    let report = "app/ssr-load-results.json";
    println!("cargo:rerun-if-changed={report}");
    let bytes = match fs::read(report) {
        Ok(bytes) => bytes,
        Err(err) if err.kind() == io::ErrorKind::NotFound => Vec::new(),
        Err(err) => return Err(err.into()),
    };
    fs::write(out.join("ssr-load-results.json"), bytes)?;
    Ok(())
}
