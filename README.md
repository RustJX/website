# RustJX website

The RustJX homepage, documentation, blog and framework changelog run in one RustJX application.

## Run locally

Install stable Rust and the native-builder CLI. From the RustJX workspace, install this checkout with `cargo install --locked --path engine/cli --force`. Then run from the website directory:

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

The site includes the RustJX runtime and browser navigation source in `vendor/rustjx` so a clean checkout can build with the metadata APIs used by the site. The crate's MIT license is included there.
