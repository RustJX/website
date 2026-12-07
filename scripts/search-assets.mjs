import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const out = process.argv[2];
const readJson = async path => JSON.parse(await readFile(path, "utf8"));
const pages = await readJson("content/pages.json");
const chapters = await readJson("app/docs/catalog.json");
const posts = await readJson("content/blog/catalog.json");

for (const chapter of chapters) {
  for (const topic of chapter.topics) {
    pages.push({ path: `/docs/${chapter.slug}/${topic.slug}`, title: topic.title,
      description: topic.description, section: chapter.title });
  }
}
for (const post of posts) {
  pages.push({ path: "/blog/" + post.slug, title: post.title, description: post.summary,
    section: post.category, tags: post.tags });
}

const logoSvg = await readFile("media/rustjx-logo.svg", "utf8");
const logo = await loadImage(Buffer.from(logoSvg.replace('fill="#000000"', 'fill="#ffffff"')));
const heroLogo = await loadImage(Buffer.from(logoSvg.replace('fill="#000000">', `fill="url(#metal)">
  <defs><linearGradient id="metal" gradientUnits="userSpaceOnUse" x1="290" y1="-165" x2="570" y2="466">
    <stop stop-color="#747982"/><stop offset=".32" stop-color="#edece7"/>
    <stop offset=".49" stop-color="#b0b4ba"/><stop offset=".61" stop-color="#787f89"/>
    <stop offset=".83" stop-color="#cad0d5"/><stop offset="1" stop-color="#92969b"/>
  </linearGradient></defs>`)));
if (!GlobalFonts.registerFromPath("fonts/geist-latin-wght-normal.woff2", "RustJX Sans")) {
  throw new Error("Cannot load Geist for social previews");
}
function drawHome(ctx, title) {
  const { width, height } = ctx.canvas;
  const cx = width / 2, cy = height / 2;
  const grid = createCanvas(width, height);
  const g = grid.getContext("2d");
  g.fillStyle = "#626873";
  for (let x = cx % 80; x < width; x += 80) g.fillRect(x, 0, 1, height);
  for (let y = cy % 80; y < height; y += 80) g.fillRect(0, y, width, 1);
  g.globalCompositeOperation = "destination-in";
  g.translate(cx, cy);
  g.scale(cx * 1.14, cy * 1.14);
  const fade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  fade.addColorStop(.08, "transparent");
  fade.addColorStop(.35, "rgba(0,0,0,.07)");
  fade.addColorStop(.64, "rgba(0,0,0,.18)");
  fade.addColorStop(1, "transparent");
  g.fillStyle = fade;
  g.fillRect(-1, -1, 2, 2);
  ctx.drawImage(grid, 0, 0);
  const markWidth = 640, markHeight = markWidth * 280 / 892;
  ctx.drawImage(heroLogo, cx - markWidth / 2, 130, markWidth, markHeight);
  ctx.textAlign = "center";
  ctx.font = '550 56px "RustJX Sans"';
  ctx.fillStyle = "#f4f4f4";
  let line = "", baseline = 414;
  for (const word of title.split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > 660) {
      ctx.fillText(line, cx, baseline);
      baseline += 60;
      line = word;
    } else line = next;
  }
  ctx.fillText(line, cx, baseline);
}

const images = [];
await mkdir(join(out, "social"), { recursive: true });
for (const page of pages) {
  const name = (page.path.slice(1) || "home").replaceAll("/", "--") + ".png";
  if (!/^[a-z0-9-]+\.png$/.test(name) || images.some(image => image.name === name)) {
    throw new Error("Invalid or duplicate preview filename: " + name);
  }
  page.image = "/assets/social/" + name;
  const canvas = createCanvas(1200, 630);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#101113";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (page.path === "/") {
    drawHome(ctx, page.title);
  } else {
    ctx.drawImage(logo, 66, 65, 138, 44);
    ctx.fillStyle = page.path.startsWith("/blog") ? "#f2a49b" : "#a4caef";
    ctx.font = '32px "RustJX Sans"';
    ctx.fillText(page.section || "RustJX", 66, 214);
    ctx.font = '600 74px "RustJX Sans"';
    ctx.fillStyle = "#f4f4f4";
    let line = "", y = 316;
    for (const word of page.title.split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (line && ctx.measureText(next).width > 1050) {
        ctx.fillText(line, 62, y); y += 84; line = word;
      } else line = next;
    }
    ctx.fillText(line, 62, y);
    ctx.font = '28px "RustJX Sans"';
    ctx.fillStyle = "#adb0b7";
    ctx.fillText("rustjx.com", 66, 559);
  }
  await writeFile(join(out, "social", name), canvas.toBuffer("image/png"));
  images.push({ name, path: page.image });
}
await writeFile(join(out, "search-pages.json"), JSON.stringify(pages));
await writeFile(join(out, "social.rs"), "&[\n" + images.map(({ name, path }) =>
  `(${JSON.stringify(path)}, include_bytes!(concat!(env!("OUT_DIR"), "/social/${name}")).as_slice()),`
).join("\n") + "\n]");
