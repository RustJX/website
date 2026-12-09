import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// esbuild exposes this article's exports as RustJXArticle before Rust calls the renderer.
globalThis.rustjxRender = () => renderToStaticMarkup(createElement(RustJXArticle.default));
