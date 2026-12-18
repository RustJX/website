# RustJX website

The RustJX homepage, documentation, blog and framework changelog run in one RustJX application.

## Run locally

Install stable Rust and the matching CLI with `cargo install cargo-rustjx --locked --version 0.3.0`. Then run from the website directory:

```sh
cargo rustjx dev
```

The first build downloads the locked frontend packages and standalone esbuild. Cargo compiles MDX to React modules, renders them with embedded V8, and generates the search index and 1200×630 PNG previews using the bundled Geist font. Node.js, npm and Bun are optional.

Open [localhost:3002](http://127.0.0.1:3002). After editing a React page or stylesheet, rerun the frontend build and restart the server.

## Checks

```sh
cargo rustjx build
cargo test --locked
```

For the additional TypeScript and browser hydration checks, use Node.js 22.18+ and run `npm ci`, `npm run check`, `cargo build --locked` and `npm test`.

The site uses the RustJX 0.3.0 runtime and browser navigation source in `vendor/rustjx`. Keep the site's `Page::favicon` extension in `src/app.rs` when refreshing the vendored crate. The crate's MIT license is included there. The site renders pages on request with V8, so `.rustjx.config` disables static HTML generation.
