# RustJX website

The RustJX homepage, documentation, blog and framework changelog run in one RustJX application.

## Run locally

Install stable Rust and Bun, then run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run build
cargo run --locked
```

Open [localhost:3002](http://127.0.0.1:3002). After editing a React page or stylesheet, rerun the frontend build and restart the server.

## Checks

```sh
bun run check
bun run build
cargo build --locked
bun run test
```

The site includes the RustJX runtime and React build tools in `vendor/rustjx` so a clean checkout can build with the metadata APIs used by the site. The crate's MIT license is included there.
