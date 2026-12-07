use std::{env, fs, io, path::PathBuf, process::Command};

fn main() -> io::Result<()> {
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap());
    for input in [
        "content/blog",
        "content/pages.json",
        "app/docs/catalog.json",
        "scripts/search-assets.mjs",
        "fonts/geist-latin-wght-normal.woff2",
        "media/rustjx-logo.svg",
        "scripts/compile-posts.mjs",
        "package.json",
        "bun.lock",
    ] {
        println!("cargo:rerun-if-changed={input}");
    }
    let output = out.join("posts.json");
    let status = Command::new("bun")
        .arg("scripts/compile-posts.mjs")
        .arg(output)
        .status()
        .expect("Bun is required to compile the blog's MDX articles");
    assert!(status.success(), "MDX compilation failed");

    let built = Command::new("bun")
        .arg("scripts/search-assets.mjs")
        .arg(&out)
        .status()?;
    assert!(built.success(), "Social preview generation failed");

    let report = "app/ssr-load-results.json";
    println!("cargo:rerun-if-changed={report}");
    let bytes = match fs::read(report) {
        Ok(bytes) => bytes,
        Err(err) if err.kind() == io::ErrorKind::NotFound => Vec::new(),
        Err(err) => return Err(err),
    };
    fs::write(out.join("ssr-load-results.json"), bytes)
}
