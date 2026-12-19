import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { Window } from "happy-dom";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";

const binary = fileURLToPath(new URL("../target/debug/rustjx-website", import.meta.url));
let server: ChildProcess;
let base: URL;
const publicOrigin = "https://rustjx.example";
const urlFor = (path: string) => new URL(path, base);

before(async () => {
  server = spawn(binary, [], { env: { PATH: "", RUSTJX_PUBLIC_URL: publicOrigin, RUSTJX_ADDR: "127.0.0.1:0" }, stdio: ["ignore", "pipe", "inherit"] });
  const lines = createInterface({ input: server.stdout! });
  try {
    for await (const line of lines) {
      assert.ok(line.startsWith("RustJX http://"));
      base = new URL(line.slice("RustJX ".length));
      return;
    }
    throw new Error("RustJX exited before printing its address");
  } finally {
    lines.close();
  }
});

after(async () => {
  if (server?.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
});

test("the index links to each MDX feature and its body is in the first HTML", async () => {
  const window = new Window();
  try {
    const parser = new window.DOMParser();
    const listing = await fetch(urlFor("/blog"), { redirect: "error" });
    assert.equal(listing.status, 200);
    const index = parser.parseFromString(await listing.text(), "text/html");
    const home = parser.parseFromString(await (await fetch(urlFor("/"))).text(), "text/html");
    const homeCards = home.querySelectorAll("#latest-posts .post-card");
    assert.equal(homeCards.length, 3);
    assert.equal(home.querySelector("#latest-posts .featured-post"), null);
    assert.equal(index.querySelectorAll(".featured-post").length, 1);
    assert.equal(index.querySelector(".featured-post"), index.querySelector(".post-card"));
    for (const grid of [home.querySelector("#latest-posts")!, index.querySelector(".contents")!]) {
      assert.equal(grid.querySelectorAll(".post-cover img").length, 1);
      assert.ok(grid.querySelector(".post-card")?.querySelector(".post-cover img"));
    }
    for (const [slug, heading] of [
      ["why-rustjx", "Give the handler the first word"],
      ["how-much-ram-does-your-server-need", "Read the number with its workload"],
      ["shipping-a-rustjx-binary", "Build the view before the executable"],
    ]) {
      const path = "/blog/" + slug;
      assert.ok(home.querySelector(`#latest-posts a[href="${path}"]`));
      const link = index.querySelector(`.contents a[href="${path}"]`);
      assert.ok(link);
      const response = await fetch(urlFor(path), { redirect: "error" });
      assert.equal(response.status, 200);
      const article = parser.parseFromString(await response.text(), "text/html");
      const published = article.querySelector("article .post-meta time")?.getAttribute("datetime");
      assert.match(published, /^\d{4}-\d{2}-\d{2}$/);
      const meta = article.querySelector("article .post-meta")?.textContent;
      assert.match(meta, /\b[1-9]\d* min read$/);
      assert.equal(link?.querySelector(".post-meta")?.textContent, meta);
      assert.equal(home.querySelector(`#latest-posts a[href="${path}"] .post-meta`)?.textContent, meta);
      const shares = article.querySelectorAll(".post-share a");
      assert.equal(shares.length, 3);
      for (const share of shares) {
        const params = new URL(share.getAttribute("href")!).searchParams;
        assert.equal(params.get("url") ?? params.get("text")?.split(" ").at(-1), publicOrigin + path);
      }
      assert.equal(article.querySelector('link[rel="canonical"]')?.getAttribute("href"), publicOrigin + path);
      assert.equal(article.querySelector("article h1")?.textContent, link?.querySelector("h2")?.textContent);
      assert.equal(Boolean(article.querySelector(".post-cover img")), link?.closest("li")?.classList.contains("featured-post"));
      assert.equal(article.querySelector(".prose h2")?.textContent, heading);
      if (slug === "shipping-a-rustjx-binary") {
        assert.ok(article.querySelector(".prose pre code")?.textContent?.includes("cargo build --locked --release"));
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
      assert.equal(response.status, 200);
      const doc = new window.DOMParser().parseFromString(await response.text(), "text/html");
      assert.equal(doc.querySelectorAll(".contents .post-card").length, count);
      assert.equal(doc.querySelector(".featured-post"), null);
      assert.equal(doc.querySelector('[role="status"]')?.textContent,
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
    assert.equal(home.querySelector('footer a[href="/changelog"]')?.textContent, "Changelog");
    const link = home.querySelector('header nav a[href="/changelog"]');
    assert.equal(link?.textContent, "Changelog");
    const response = await fetch(urlFor(link!.getAttribute("href")!), { redirect: "error" });
    assert.equal(response.status, 200);
    const doc = parser.parseFromString(await response.text(), "text/html");
    assert.equal(doc.querySelector("main h1")?.textContent, "Changelog");
    const panels = doc.querySelectorAll('[role="tabpanel"]');
    assert.equal(panels.length, 2);
    for (const panel of panels) {
      const dates = [...panel.querySelectorAll(".release-timeline time")].map(time => time.getAttribute("datetime")!);
      assert.deepEqual(dates, [...dates].sort().reverse());
    }
    const stable = doc.getElementById("stable")!;
    const candidates = doc.getElementById("release-candidates")!;
    assert.equal(stable.hidden, false);
    assert.equal(candidates.hidden, true);
    assert.ok(stable.querySelector('time[datetime="2026-12-07"]'));
    assert.ok(stable.querySelector('[id="v0.3.1"]'));
    assert.equal(stable.querySelector('[id*="-rc."]'), null);
    assert.ok(candidates.querySelector('[id="v0.3.1-rc.2"]'));
    assert.ok(candidates.querySelector('[id="v0.3.1-rc.1"]'));
    assert.equal(candidates.querySelector('h2:not([id*="-rc."])'), null);
    const handlers = doc.getElementById("v0.3.0")?.closest("section");
    assert.ok(handlers?.querySelector("h4")?.textContent?.includes("Server handlers"));
    assert.equal(handlers.querySelector("li > code")?.textContent, "handlers");
    const examples = [...handlers.querySelectorAll("pre > code")].map(code => code.textContent);
    assert.ok(examples.some(code => code?.startsWith("cargo rustjx server-bundle ")));
    assert.ok(examples.some(code => code?.includes('\nassert_eq!(err.path(), "/blog?draft");')));
    assert.equal(handlers.querySelectorAll('a[href^="https://github.com/RustJX/rustjx/pull/"]').length, 24);
    const release = doc.getElementById("v0.1.0")?.closest("section");
    assert.equal(release?.querySelector("h2")?.textContent, "v0.1.0");
    assert.equal(release?.querySelector("time")?.getAttribute("datetime"), "2026-12-07");
    assert.ok(release?.querySelector("ul")?.textContent?.includes("Boa"));
    assert.ok(release?.querySelector('a[href="https://crates.io/crates/rustjx/0.1.0"]'));
    const pullRequests = [...doc.querySelectorAll('.release-timeline a[href^="https://github.com/RustJX/rustjx/pull/"]')]
      .map(link => link.getAttribute("href"));
    assert.equal(new Set(pullRequests).size, pullRequests.length);
    const updates = doc.querySelector('section[aria-labelledby="website-updates"]');
    for (const id of ["example", "benchmarks"]) {
      assert.ok(updates?.querySelector(`a[href="/#${id}"]`));
      assert.ok(home.getElementById(id));
    }
    assert.equal(home.getElementById("example")?.nextElementSibling?.id, "benchmarks");
  } finally {
    await window.happyDOM.close();
  }
});

test("changelog selects the channel for version links, clicks and keyboard navigation", async () => {
  const window = new Window({ url: urlFor("/changelog#v0.3.1-rc.1").href });
  try {
    await hydrate(window);
    const doc = window.document;
    const stable = doc.getElementById("stable-tab")!;
    const candidates = doc.getElementById("release-candidates-tab")!;
    async function checkSelection(id: string) {
      await window.happyDOM.waitUntilComplete();
      assert.equal(doc.querySelector('[role="tab"][aria-selected="true"]')?.getAttribute("aria-controls"), id);
      assert.equal(doc.querySelector('[role="tab"][tabindex="0"]')?.id, id + "-tab");
      assert.deepEqual([...doc.querySelectorAll('[role="tabpanel"]:not([hidden])')].map(p => p.id), [id]);
    }
    await checkSelection("release-candidates");
    stable.click();
    await checkSelection("stable");
    candidates.click();
    await checkSelection("release-candidates");
    candidates.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    await checkSelection("stable");
    assert.equal(doc.activeElement, stable);
    window.location.hash = "#v0.3.1-rc.2";
    await checkSelection("release-candidates");
    window.location.hash = "#v0.3.1";
    await checkSelection("stable");
  } finally {
    await window.happyDOM.close();
  }
});

async function hydrate(window: Window) {
  const markup = await (await fetch(window.location.href)).text();
  const source = new window.DOMParser().parseFromString(markup, "text/html");
  for (const id of ["root", "props"]) {
    window.document.body.append(window.document.importNode(source.getElementById(id)!, true));
  }
  const script = source.querySelector("script[src]")!.getAttribute("src")!;
  runInNewContext(await (await fetch(urlFor(script))).text(), {
    window, document: window.document, navigator: window.navigator, console, performance, URL, AbortController,
    IntersectionObserver: window.IntersectionObserver,
    setTimeout: window.setTimeout.bind(window), clearTimeout: window.clearTimeout.bind(window),
  });
  await window.happyDOM.waitUntilComplete();
}

test("both homepage actions copy one prompt for React migration, new apps and Cloud deployment", async () => {
  const window = new Window({ url: urlFor("/").href, width: 390 });
  try {
    let copied = "";
    Object.defineProperty(window.navigator, "clipboard", {
      value: { writeText: async (text: string) => { copied = text; } },
    });
    await hydrate(window);
    const doc = window.document;
    const triggers = doc.querySelectorAll<HTMLButtonElement>(".ai-start");
    assert.equal(triggers.length, 2);
    for (const trigger of triggers) {
      assert.equal(trigger.nextElementSibling?.getAttribute("href"), "/docs/getting-started/first-page");
      trigger.click();
      await window.happyDOM.waitUntilComplete();
      const dialog = doc.querySelector<HTMLDialogElement>(".ai-dialog")!;
      assert.ok(dialog.open);
      assert.equal(dialog.querySelector("select"), null);
      assert.equal(dialog.querySelectorAll("textarea").length, 1);
      const preview = dialog.querySelector("textarea")!.value;
      assert.match(preview, /existing React web app/);
      assert.match(preview, /package\.json scripts and dependencies alongside actual page, route or browser entry files/);
      assert.match(preview, /If there is no web app, create a new RustJX app/);
      assert.doesNotMatch(preview, /folder is (?:not )?empty|next\.?js/i);
      assert.match(preview, /rjx login/);
      assert.match(preview, /rjx deploy --previous/);
      assert.ok(preview.includes("https://<slug>.rjx.app"));
      assert.doesNotMatch(dialog.querySelector('[role="status"]')!.textContent, /Copied/);
      copied = "";
      dialog.querySelector<HTMLButtonElement>(".ai-copy button")!.click();
      await window.happyDOM.waitUntilComplete();
      assert.equal(copied, preview);
      assert.equal(dialog.querySelector('[role="status"]')!.textContent, "Copied");
      dialog.querySelector<HTMLButtonElement>('[aria-label="Close dialog"]')!.click();
      await window.happyDOM.waitUntilComplete();
      assert.equal(doc.querySelector(".ai-dialog"), null);
    }
  } finally {
    await window.happyDOM.close();
  }
});

test("mobile benchmark cards navigate when a tap blurs the summary before click", async () => {
  const window = new Window({ url: urlFor("/changelog").href, width: 390 });
  try {
    await hydrate(window);
    const doc = window.document;
    const paths = [...doc.querySelectorAll(".benchmark-card")].map(card => card.getAttribute("href")!);
    assert.ok(paths.length > 1 && paths.includes("/benchmarks/all"));
    for (const path of paths) {
      doc.querySelector<HTMLButtonElement>(".site-menu-toggle")!.click();
      await window.happyDOM.waitUntilComplete();
      const menu = doc.querySelector<HTMLDetailsElement>(".benchmark-menu")!;
      const summary = menu.querySelector("summary")!;
      summary.focus();
      summary.click();
      const label = menu.querySelector(`a.benchmark-card[href="${path}"] span`)!;
      label.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }));
      summary.blur();
      assert.ok(menu.open, "the tapped card stays visible until click");
      label.click();
      await window.happyDOM.waitUntilComplete();
      assert.equal(window.location.pathname, path);
      assert.equal(doc.querySelector(".site-menu-toggle")?.getAttribute("aria-expanded"), "false");
    }
  } finally {
    await window.happyDOM.close();
  }
});

test("article search matches titles and summaries and can clear an empty result", async () => {
  const window = new Window({ url: urlFor("/blog").href });
  try {
    await hydrate(window);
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
    assert.equal(articles().length, 1);
    assert.ok(articles()[0]?.textContent?.includes("How much RAM"));
    search("no-such-article");
    await window.happyDOM.waitUntilComplete();
    assert.equal(articles().length, 0);
    assert.equal(doc.querySelector('[role="status"]')?.textContent, "No articles found.");
    doc.querySelector<HTMLButtonElement>(".post-search button")!.click();
    await window.happyDOM.waitUntilComplete();
    assert.equal(articles().length, total);
  } finally {
    await window.happyDOM.close();
  }
});


test("every sitemap URL has server-rendered metadata, a shareable image and safe external links", { timeout: 60_000 }, async () => {
  const robots = await (await fetch(urlFor("/robots.txt"))).text();
  assert.ok(robots?.includes("Sitemap: " + publicOrigin + "/sitemap.xml"));
  const llms = await (await fetch(urlFor("/llms.txt"))).text();
  assert.ok(llms.startsWith("# RustJX"));
  assert.ok(llms?.includes(publicOrigin + "/docs/navigation/client-navigation"));
  const sitemap = await (await fetch(urlFor("/sitemap.xml"))).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]));
  assert.equal(new Set(urls.map(url => url.href)).size, urls.length);
  assert.ok(urls.map(url => url.pathname)?.includes("/blog/why-rustjx"));
  const window = new Window();
  const parser = new window.DOMParser();
  try {
    for (const url of urls) {
      assert.equal(url.origin, publicOrigin);
      const response = await fetch(urlFor(url.pathname), { redirect: "error" });
      assert.equal(response.status, 200);
      const doc = parser.parseFromString(await response.text(), "text/html");
      for (const link of doc.querySelectorAll("a[href]")) {
        const destination = new URL(link.getAttribute("href")!, url);
        if (["http:", "https:"].includes(destination.protocol) && destination.origin !== url.origin) {
          assert.equal(link.getAttribute("target"), "_blank", destination.href);
          assert.ok(link.relList.contains("noopener"), destination.href);
        }
      }
      const content = (selector: string) => doc.head.querySelector(selector)?.getAttribute("content");
      assert.equal(content('meta[name="generator"]'), "RustJX");
      assert.equal(doc.head.querySelector('link[rel="icon"]')?.getAttribute("href"), "/favicon.png");
      assert.equal(doc.head.querySelector('link[rel="canonical"]')?.getAttribute("href"), url.href);
      assert.equal(content('meta[property="og:url"]'), url.href);
      assert.ok(content('meta[name="description"]'));
      assert.equal(content('meta[name="twitter:card"]'), "summary_large_image");
      const img = new URL(content('meta[property="og:image"]')!);
      assert.equal(img.origin, publicOrigin);
      const png = await fetch(urlFor(img.pathname));
      assert.ok(png.headers.get("content-type")?.includes("image/png"));
      const bytes = Buffer.from(await png.arrayBuffer());
      assert.equal(bytes.subarray(1, 4).toString(), "PNG");
      assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1200, 630]);
      const schema = JSON.parse(doc.head.querySelector('script[type="application/ld+json"]')!.textContent);
      assert.equal(schema["@context"], "https://schema.org");
      const types = schema["@graph"].map((item: Record<string, unknown>) => item["@type"]);
      if (url.pathname === "/") assert.ok(types?.includes("SoftwareSourceCode"));
      if (url.pathname.startsWith("/blog/")) assert.ok(types?.includes("BlogPosting"));
      if (url.pathname.startsWith("/docs/")) assert.ok(types?.includes("TechArticle"));
    }
    const navigation = await (await fetch(urlFor("/blog/why-rustjx"), {
      headers: { Accept: "application/vnd.rustjx.page+json" },
    })).json();
    assert.ok(navigation.head?.includes("BlogPosting"));
    assert.equal(parser.parseFromString(navigation.head, "text/html").querySelector('link[rel="icon"]')?.getAttribute("href"), "/favicon.png");
    for (const path of ["/blog?tag=rust", "/blog/no-such-post"]) {
      const response = await fetch(urlFor(path));
      assert.equal(response.status, path.includes("?") ? 200 : 404);
      const head = parser.parseFromString(await response.text(), "text/html").head;
      assert.ok(head.querySelector('meta[name="robots"]')?.getAttribute("content")?.includes("noindex"));
    }
  } finally {
    await window.happyDOM.close();
  }
});

test("server-only benchmark tables match the published measurements", async () => {
  const window = new Window();
  try {
    const parser = new window.DOMParser();
    const page = async (path: string) => {
      const response = await fetch(urlFor(path), { redirect: "error" });
      assert.equal(response.status, 200);
      return parser.parseFromString(await response.text(), "text/html");
    };
    const catalog = await page("/benchmarks/all");
    const path = "/benchmarks/server-only";
    const doc = await page(path);
    const entry = catalog.querySelector(`.benchmark-index-list a[href="${path}"] span`);
    assert.equal(entry?.textContent, doc.querySelector("main h1")?.textContent);
    const link = doc.querySelector('main a[href="/assets/server-only/runs.json"]');
    assert.ok(link);
    const data = await (await fetch(urlFor(link.getAttribute("href")!))).json();
    const tables = doc.querySelectorAll("main table");
    assert.equal(tables.length, 2);
    const median = (values: number[]) => values.sort((a, b) => a - b)[1];
    // Match the Python benchmark summary when an RSS reading falls exactly between tenths.
    const rss = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 1, maximumFractionDigits: 1, roundingMode: "halfEven",
    });
    let total = 0;
    const digests = new Set<string>();
    for (const [i, key] of ["sequential", "concurrent"].entries()) {
      const rows = tables[i].querySelectorAll("tbody tr");
      assert.equal(data[key].length, 9);
      for (const [j, label] of ["rc1", "rc2", "html"].entries()) {
        const runs = data[key].filter(run => run.label === label);
        assert.equal(runs.length, 3);
        let count = 0;
        for (const run of runs) {
          const load = run.autocannon;
          digests.add(run.mainSHA256);
          assert.equal(load.errors + load.timeouts + load.non2xx, 0);
          assert.equal(load.statusCodeStats["200"].count, load.requests.total);
          assert.equal(run.htmlBytes, label === "html" ? 9919 : 18532);
          count += load.requests.total;
        }
        total += count;
        const cells = [...rows[j].querySelectorAll("td")].map(td => td.textContent.replaceAll(",", ""));
        assert.deepEqual(cells, [
          String(count),
          median(runs.map(r => r.autocannon.requests.total / r.autocannon.duration)).toFixed(1),
          median(runs.map(r => r.autocannon.latency.p95)).toFixed(2),
          rss.format(median(runs.map(r => Math.max(...r.rssMiB.slice(0, r.endIndex + 1).map(pair => pair[1]))))),
        ]);
      }
    }
    assert.equal(digests.size, 1);
    assert.equal(total, 125206);
  } finally {
    await window.happyDOM.close();
  }
});
