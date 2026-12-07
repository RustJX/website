import { readdir, readFile, writeFile } from "node:fs/promises";
import { evaluate } from "@mdx-js/mdx";
import { createElement } from "react";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";

const content = new URL("../content/blog/", import.meta.url);
const files = (await readdir(content)).filter(name => name.endsWith(".mdx")).sort();
const catalog = JSON.parse(await readFile(new URL("catalog.json", content), "utf8"));
const posts = [];
const slugs = new Set();
const window = new Window();

const filesBySlug = new Map(files.map(name => [name.replace(/^\d+-/, "").slice(0, -4), name]));
if (catalog.length !== files.length) throw new Error("MDX files and the article catalog differ");

for (const { slug, title, summary, category, cover, tags } of catalog) {
  const name = filesBySlug.get(slug);
  if (!name) throw new Error(`Missing MDX for ${slug}`);
  const file = new URL(name, content);
  const { default: Article } = await evaluate(
    { value: await readFile(file, "utf8"), path: file.pathname },
    { ...runtime, baseUrl: file.href },
  );
  if (!title || !summary || !category || !Array.isArray(cover) || !cover.length || slugs.has(slug)) {
    throw new Error(`Invalid or duplicated article metadata in ${name}`);
  }
  if (!Array.isArray(tags) || !tags.length || !tags.every(tag => typeof tag === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag)) || new Set(tags).size !== tags.length) {
    throw new Error(`Invalid hashtags in ${name}`);
  }
  slugs.add(slug);
  const html = renderToStaticMarkup(createElement(Article));
  const document = new window.DOMParser().parseFromString(html, "text/html");
  const paragraphs = [...document.querySelectorAll("p")].map(p => p.textContent);
  posts.push({ slug, title, summary, category, cover, tags, paragraphs, html });
}

await window.happyDOM.close();
await writeFile(process.argv[2], JSON.stringify(posts));
