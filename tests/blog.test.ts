import { afterAll, beforeAll, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";

const binary = fileURLToPath(new URL("../target/debug/rustjx-website", import.meta.url));
let server: ReturnType<typeof Bun.spawn>;
let base: URL;
const publicOrigin = "https://rustjx.example";
const urlFor = (path: string) => new URL(path, base);

beforeAll(async () => {
  server = Bun.spawn([binary], { env: { PATH: "", RUSTJX_PUBLIC_URL: publicOrigin, RUSTJX_ADDR: "127.0.0.1:0" }, stdout: "pipe", stderr: "inherit" });
  let line = "";
  for await (const chunk of server.stdout) {
    line += new TextDecoder().decode(chunk);
    if (line.includes("\n")) break;
  }
  expect(line).toStartWith("RustJX http://");
  base = new URL(line.trim().slice("RustJX ".length));
});

afterAll(async () => {
  server?.kill();
  if (server) await server.exited;
});

test("the index links to each MDX feature and its body is in the first HTML", async () => {
  const window = new Window();
  try {
    const parser = new window.DOMParser();
    const listing = await fetch(urlFor("/blog"), { redirect: "error" });
    expect(listing.status).toBe(200);
    const index = parser.parseFromString(await listing.text(), "text/html");
    const home = parser.parseFromString(await (await fetch(urlFor("/"))).text(), "text/html");
    const homeCards = home.querySelectorAll("#latest-posts .post-card");
    expect(homeCards).toHaveLength(3);
    expect(home.querySelector("#latest-posts .featured-post")).toBeNull();
    expect(index.querySelectorAll(".featured-post")).toHaveLength(1);
    expect(index.querySelector(".featured-post")).toBe(index.querySelector(".post-card"));
    for (const grid of [home.querySelector("#latest-posts")!, index.querySelector(".contents")!]) {
      expect(grid.querySelectorAll(".post-cover img")).toHaveLength(1);
      expect(grid.querySelector(".post-card")?.querySelector(".post-cover img")).toBeTruthy();
    }
    for (const [slug, heading] of [
      ["why-rustjx", "Give the handler the first word"],
      ["how-much-ram-does-your-server-need", "Read the number with its workload"],
      ["shipping-a-rustjx-binary", "Build the view before the executable"],
    ]) {
      const path = "/blog/" + slug;
      expect(home.querySelector(`#latest-posts a[href="${path}"]`)).toBeTruthy();
      const link = index.querySelector(`.contents a[href="${path}"]`);
      expect(link).toBeTruthy();
      const response = await fetch(urlFor(path), { redirect: "error" });
      expect(response.status).toBe(200);
      const article = parser.parseFromString(await response.text(), "text/html");
      expect(article.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(publicOrigin + path);
      expect(article.querySelector("article h1")?.textContent).toBe(link?.querySelector("h2")?.textContent);
      expect(Boolean(article.querySelector(".post-cover img"))).toBe(link?.closest("li")?.classList.contains("featured-post"));
      expect(article.querySelector(".prose h2")?.textContent).toBe(heading);
      if (slug === "shipping-a-rustjx-binary") {
        expect(article.querySelector(".prose pre code")?.textContent).toContain("cargo build --locked --release");
      }
    }
  } finally {
    await window.happyDOM.close();
  }
});

test("category and hashtag links open filtered results directly", async () => {
  const window = new Window();
  try {
    for (const [query, count] of [["category=Performance", 1], ["tag=react", 2], ["tag=absent", 0]] as const) {
      const response = await fetch(urlFor("/blog?" + query));
      expect(response.status).toBe(200);
      const doc = new window.DOMParser().parseFromString(await response.text(), "text/html");
      expect(doc.querySelectorAll(".contents .post-card")).toHaveLength(count);
      expect(doc.querySelector(".featured-post")).toBeNull();
      expect(doc.querySelector('[role="status"]')?.textContent).toBe(
        ["No articles found.", "1 article", "2 articles"][count]
      );
    }
  } finally {
    await window.happyDOM.close();
  }
});

test("the header and footer link to framework releases by version and publication date", async () => {
  const window = new Window();
  try {
    const parser = new window.DOMParser();
    const home = parser.parseFromString(await (await fetch(urlFor("/"))).text(), "text/html");
    expect(home.querySelector('footer a[href="/changelog"]')?.textContent).toBe("Changelog");
    const link = home.querySelector('header nav a[href="/changelog"]');
    expect(link?.textContent).toBe("Changelog");
    const response = await fetch(urlFor(link!.getAttribute("href")!), { redirect: "error" });
    expect(response.status).toBe(200);
    const doc = parser.parseFromString(await response.text(), "text/html");
    expect(doc.querySelector("main h1")?.textContent).toBe("Changelog");
    const dates = [...doc.querySelectorAll(".release-timeline time")].map(time => time.getAttribute("datetime")!);
    expect(dates).toContain("2026-12-07");
    expect(dates).toEqual([...dates].sort().reverse());
    const release = doc.getElementById("v0.1.0")?.closest("section");
    expect(release?.querySelector("h2")?.textContent).toBe("v0.1.0");
    expect(release?.querySelector("time")?.getAttribute("datetime")).toBe("2026-12-07");
    expect(release?.querySelector("ul")?.textContent).toContain("Boa");
    expect(release?.querySelector("a")?.getAttribute("href")).toBe("https://crates.io/crates/rustjx/0.1.0");
    const updates = doc.querySelector('section[aria-labelledby="website-updates"]');
    for (const id of ["example", "benchmarks"]) {
      expect(updates?.querySelector(`a[href="/#${id}"]`)).toBeTruthy();
      expect(home.getElementById(id)).toBeTruthy();
    }
    expect(home.getElementById("example")?.nextElementSibling?.id).toBe("benchmarks");
  } finally {
    await window.happyDOM.close();
  }
});

test("article search matches titles and summaries and can clear an empty result", async () => {
  const start = urlFor("/blog");
  const window = new Window({ url: start.href });
  try {
    const markup = await (await fetch(start)).text();
    const source = new window.DOMParser().parseFromString(markup, "text/html");
    for (const id of ["root", "props"]) {
      window.document.body.append(window.document.importNode(source.getElementById(id)!, true));
    }
    const script = source.querySelector("script[src]")!.getAttribute("src")!;
    runInNewContext(await (await fetch(urlFor(script))).text(), {
      window, document: window.document, navigator: window.navigator, console, performance, URL,
      setTimeout: window.setTimeout.bind(window), clearTimeout: window.clearTimeout.bind(window),
    });
    await window.happyDOM.waitUntilComplete();
    const doc = window.document;
    const input = doc.querySelector<HTMLInputElement>('input[type="search"]')!;
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
    const search = (value: string) => {
      setValue.call(input, value);
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    };
    const articles = () => doc.querySelectorAll(".contents li");
    const total = articles().length;
    search("31.2 MIB");
    await window.happyDOM.waitUntilComplete();
    expect(articles()).toHaveLength(1);
    expect(articles()[0]?.textContent).toContain("How much RAM");
    search("no-such-article");
    await window.happyDOM.waitUntilComplete();
    expect(articles()).toHaveLength(0);
    expect(doc.querySelector('[role="status"]')?.textContent).toBe("No articles found.");
    doc.querySelector<HTMLButtonElement>(".post-search button")!.click();
    await window.happyDOM.waitUntilComplete();
    expect(articles()).toHaveLength(total);
  } finally {
    await window.happyDOM.close();
  }
});


test("every sitemap URL has server-rendered metadata, a shareable image and safe external links", async () => {
  const robots = await (await fetch(urlFor("/robots.txt"))).text();
  expect(robots).toContain("Sitemap: " + publicOrigin + "/sitemap.xml");
  const llms = await (await fetch(urlFor("/llms.txt"))).text();
  expect(llms).toStartWith("# RustJX");
  expect(llms).toContain(publicOrigin + "/docs/navigation/client-navigation");
  const sitemap = await (await fetch(urlFor("/sitemap.xml"))).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]));
  expect(new Set(urls.map(url => url.href)).size).toBe(urls.length);
  expect(urls.map(url => url.pathname)).toContain("/blog/why-rustjx");
  const window = new Window();
  const parser = new window.DOMParser();
  try {
    for (const url of urls) {
      expect(url.origin).toBe(publicOrigin);
      const response = await fetch(urlFor(url.pathname), { redirect: "error" });
      expect(response.status).toBe(200);
      const doc = parser.parseFromString(await response.text(), "text/html");
      for (const link of doc.querySelectorAll("a[href]")) {
        const destination = new URL(link.getAttribute("href")!, url);
        if (["http:", "https:"].includes(destination.protocol) && destination.origin !== url.origin) {
          expect(link.getAttribute("target"), destination.href).toBe("_blank");
          expect(link.relList.contains("noopener"), destination.href).toBe(true);
        }
      }
      const content = (selector: string) => doc.head.querySelector(selector)?.getAttribute("content");
      expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(url.href);
      expect(content('meta[property="og:url"]')).toBe(url.href);
      expect(content('meta[name="description"]')).toBeTruthy();
      expect(content('meta[name="twitter:card"]')).toBe("summary_large_image");
      const img = new URL(content('meta[property="og:image"]')!);
      expect(img.origin).toBe(publicOrigin);
      const png = await fetch(urlFor(img.pathname));
      expect(png.headers.get("content-type")).toContain("image/png");
      const bytes = Buffer.from(await png.arrayBuffer());
      expect(bytes.subarray(1, 4).toString()).toBe("PNG");
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
      const schema = JSON.parse(doc.head.querySelector('script[type="application/ld+json"]')!.textContent);
      expect(schema["@context"]).toBe("https://schema.org");
      const types = schema["@graph"].map((item: Record<string, unknown>) => item["@type"]);
      if (url.pathname === "/") expect(types).toContain("SoftwareSourceCode");
      if (url.pathname.startsWith("/blog/")) expect(types).toContain("BlogPosting");
      if (url.pathname.startsWith("/docs/")) expect(types).toContain("TechArticle");
    }
    const navigation = await (await fetch(urlFor("/blog/why-rustjx"), {
      headers: { Accept: "application/vnd.rustjx.page+json" },
    })).json();
    expect(navigation.head).toContain("BlogPosting");
    for (const path of ["/blog?tag=rust", "/blog/no-such-post"]) {
      const response = await fetch(urlFor(path));
      expect(response.status).toBe(path.includes("?") ? 200 : 404);
      const head = parser.parseFromString(await response.text(), "text/html").head;
      expect(head.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    }
  } finally {
    await window.happyDOM.close();
  }
}, 60_000);
