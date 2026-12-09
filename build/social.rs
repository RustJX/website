use crate::{Result, posts::Article};
use resvg::{tiny_skia, usvg};
use rustybuzz::{
    Face, UnicodeBuffer, Variation,
    ttf_parser::{GlyphId, OutlineBuilder, Tag},
};
use serde::{Deserialize, Serialize};
use std::{collections::BTreeSet, fmt::Write, fs, path::Path};

#[derive(Deserialize, Serialize)]
struct Page {
    path: String,
    title: String,
    description: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    section: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    tags: Option<Vec<String>>,
    #[serde(default)]
    image: String,
}

#[derive(Deserialize)]
struct Chapter {
    slug: String,
    title: String,
    topics: Vec<Topic>,
}
#[derive(Deserialize)]
struct Topic {
    slug: String,
    title: String,
    description: String,
}

fn catalog(articles: &[Article]) -> Result<Vec<Page>> {
    let mut pages: Vec<Page> = serde_json::from_slice(&fs::read("content/pages.json")?)?;
    let chapters: Vec<Chapter> = serde_json::from_slice(&fs::read("app/docs/catalog.json")?)?;
    for chapter in chapters {
        for topic in chapter.topics {
            pages.push(Page {
                path: format!("/docs/{}/{}", chapter.slug, topic.slug),
                title: topic.title,
                description: topic.description,
                section: Some(chapter.title.clone()),
                tags: None,
                image: String::new(),
            });
        }
    }
    for a in articles {
        pages.push(Page {
            path: format!("/blog/{}", a.slug),
            title: a.title.clone(),
            description: a.summary.clone(),
            section: Some(a.category.clone()),
            tags: Some(a.tags.clone()),
            image: String::new(),
        });
    }
    Ok(pages)
}

// Shaping and outlining the same variable font keeps wrapping and rasterization
// consistent on hosts with different system fonts.
#[derive(Default)]
struct Outline(String);
impl OutlineBuilder for Outline {
    fn move_to(&mut self, x: f32, y: f32) {
        write!(self.0, "M{x} {y}").unwrap();
    }
    fn line_to(&mut self, x: f32, y: f32) {
        write!(self.0, "L{x} {y}").unwrap();
    }
    fn quad_to(&mut self, x1: f32, y1: f32, x: f32, y: f32) {
        write!(self.0, "Q{x1} {y1} {x} {y}").unwrap();
    }
    fn curve_to(&mut self, x1: f32, y1: f32, x2: f32, y2: f32, x: f32, y: f32) {
        write!(self.0, "C{x1} {y1} {x2} {y2} {x} {y}").unwrap();
    }
    fn close(&mut self) {
        self.0.push('Z');
    }
}

struct Font<'a> {
    face: Face<'a>,
    scale: f32,
}

impl<'a> Font<'a> {
    fn new(data: &'a [u8], size: f32, weight: f32) -> Result<Self> {
        let mut face = Face::from_slice(data, 0).ok_or("Invalid Geist font")?;
        face.set_variations(&[Variation {
            tag: Tag::from_bytes(b"wght"),
            value: weight,
        }]);
        let scale = size / face.units_per_em() as f32;
        Ok(Self { face, scale })
    }
    fn shape(&self, text: &str) -> rustybuzz::GlyphBuffer {
        let mut buffer = UnicodeBuffer::new();
        buffer.push_str(text);
        buffer.guess_segment_properties();
        rustybuzz::shape(&self.face, &[], buffer)
    }
    fn width(&self, text: &str) -> f32 {
        self.shape(text)
            .glyph_positions()
            .iter()
            .map(|p| p.x_advance)
            .sum::<i32>() as f32
            * self.scale
    }
    fn line(&self, svg: &mut String, text: &str, x: f32, y: f32, color: &str) {
        let glyphs = self.shape(text);
        write!(
            svg,
            r#"<g fill="{color}" transform="translate({x} {y}) scale({} {})">"#,
            self.scale, -self.scale
        )
        .unwrap();
        let mut cursor = 0;
        for (glyph, pos) in glyphs.glyph_infos().iter().zip(glyphs.glyph_positions()) {
            let mut outline = Outline::default();
            if self
                .face
                .outline_glyph(GlyphId(glyph.glyph_id as u16), &mut outline)
                .is_some()
            {
                write!(
                    svg,
                    r#"<path transform="translate({} {})" d="{}"/>"#,
                    cursor + pos.x_offset,
                    pos.y_offset,
                    outline.0
                )
                .unwrap();
            }
            cursor += pos.x_advance;
        }
        svg.push_str("</g>");
    }
    fn wrap(&self, title: &str, width: f32) -> Vec<String> {
        let mut lines = Vec::new();
        let mut line = String::new();
        for word in title.split_whitespace() {
            if line.is_empty() {
                line.push_str(word);
                continue;
            }
            let next = format!("{line} {word}");
            if self.width(&next) > width {
                lines.push(line);
                line = word.to_owned();
            } else {
                line = next;
            }
        }
        if !line.is_empty() {
            lines.push(line);
        }
        lines
    }
}

const GRID: &str = r##"<defs>
<pattern id="grid" patternUnits="userSpaceOnUse" x="40" y="75" width="80" height="80">
  <path d="M.5 80V.5H80" fill="none" stroke="#626873"/>
</pattern>
<radialGradient id="fade"><stop offset=".08" stop-color="white" stop-opacity="0"/>
<stop offset=".35" stop-color="white" stop-opacity=".07"/><stop offset=".64" stop-color="white" stop-opacity=".18"/>
<stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
<mask id="gridfade"><ellipse cx="600" cy="315" rx="684" ry="359.1" fill="url(#fade)"/></mask>
<linearGradient id="metal" gradientUnits="userSpaceOnUse" x1="290" y1="-165" x2="570" y2="466">
<stop stop-color="#747982"/><stop offset=".32" stop-color="#edece7"/><stop offset=".49" stop-color="#b0b4ba"/>
<stop offset=".61" stop-color="#787f89"/><stop offset=".83" stop-color="#cad0d5"/><stop offset="1" stop-color="#92969b"/></linearGradient>
</defs><rect width="1200" height="630" fill="url(#grid)" mask="url(#gridfade)"/>"##;

fn preview(page: &Page, logo: &str, ttf: &[u8], out: &Path) -> Result<()> {
    let mut svg = String::from(
        r##"<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#101113"/>"##,
    );
    if page.path == "/" {
        svg.push_str(GRID);
        svg.push_str(
            &logo
                .replacen(
                    "<svg ",
                    r#"<svg x="280" y="130" width="640" height="201" "#,
                    1,
                )
                .replace("#000000", "url(#metal)"),
        );
        let font = Font::new(ttf, 56., 550.)?;
        for (i, line) in font.wrap(&page.title, 660.).iter().enumerate() {
            font.line(
                &mut svg,
                line,
                600. - font.width(line) / 2.,
                414. + i as f32 * 60.,
                "#f4f4f4",
            );
        }
    } else {
        svg.push_str(
            &logo
                .replacen("<svg ", r#"<svg x="66" y="65" width="138" height="44" "#, 1)
                .replace("#000000", "#ffffff"),
        );
        let accent = if page.path.starts_with("/blog") {
            "#f2a49b"
        } else {
            "#a4caef"
        };
        Font::new(ttf, 32., 400.)?.line(
            &mut svg,
            page.section.as_deref().unwrap_or("RustJX"),
            66.,
            214.,
            accent,
        );
        let font = Font::new(ttf, 74., 600.)?;
        for (i, line) in font.wrap(&page.title, 1050.).iter().enumerate() {
            font.line(&mut svg, line, 62., 316. + i as f32 * 84., "#f4f4f4");
        }
        Font::new(ttf, 28., 400.)?.line(&mut svg, "rustjx.com", 66., 559., "#adb0b7");
    }
    svg.push_str("</svg>");
    let tree = usvg::Tree::from_str(&svg, &usvg::Options::default())?;
    let mut canvas = tiny_skia::Pixmap::new(1200, 630).ok_or("Cannot allocate preview image")?;
    resvg::render(
        &tree,
        tiny_skia::Transform::identity(),
        &mut canvas.as_mut(),
    );
    canvas.save_png(out)?;
    Ok(())
}

pub fn generate(articles: &[Article], out: &Path) -> Result<()> {
    let logo = fs::read_to_string("media/rustjx-logo.svg")?;
    let woff = fs::read("fonts/geist-latin-wght-normal.woff2")?;
    let font = woff2_patched::convert_woff2_to_ttf(&mut woff.as_slice())?;
    let mut pages = catalog(articles)?;
    let dir = out.join("social");
    fs::create_dir_all(&dir)?;
    let mut names = BTreeSet::new();
    let mut manifest = String::from("&[\n");
    for page in &mut pages {
        let slug = page
            .path
            .strip_prefix('/')
            .ok_or("Expected absolute page path")?;
        let stem = if slug.is_empty() {
            "home".into()
        } else {
            slug.replace('/', "--")
        };
        if !stem
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
            || !names.insert(stem.clone())
        {
            return Err(format!("Invalid or duplicate preview path {}", page.path).into());
        }
        let name = format!("{stem}.png");
        page.image = format!("/assets/social/{name}");
        preview(page, &logo, &font, &dir.join(&name))?;
        writeln!(
            manifest,
            "({:?}, include_bytes!(concat!(env!(\"OUT_DIR\"), \"/social/{name}\")).as_slice()),",
            page.image
        )?;
    }
    manifest.push_str("]\n");
    fs::write(out.join("social.rs"), manifest)?;
    fs::write(out.join("search-pages.json"), serde_json::to_vec(&pages)?)?;
    Ok(())
}
