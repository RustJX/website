use axum::{http::header, routing::get};

pub fn mount(mut app: rustjx::App) -> rustjx::App {
    for (path, mime, bytes) in [
        (
            "/assets/site-shell.css",
            "text/css",
            include_bytes!("style.css").as_slice(),
        ),
        (
            "/assets/rustjx-logo.svg",
            "image/svg+xml",
            include_bytes!("../rustjx-logo.svg").as_slice(),
        ),
        (
            "/favicon.png",
            "image/png",
            include_bytes!("../rustjx-favicon.png").as_slice(),
        ),
        (
            "/favicon.ico",
            "image/x-icon",
            include_bytes!("../rustjx-favicon.ico").as_slice(),
        ),
        (
            "/assets/geist-sans.woff2",
            "font/woff2",
            include_bytes!("../../fonts/geist-latin-wght-normal.woff2").as_slice(),
        ),
        (
            "/assets/jetbrains-mono.woff2",
            "font/woff2",
            include_bytes!("../../fonts/jetbrains-mono.woff2").as_slice(),
        ),
    ] {
        app = app.api(
            path,
            get(move || async move { ([(header::CONTENT_TYPE, mime)], bytes) }),
        );
    }
    app
}
