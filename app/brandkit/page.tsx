import { PoweredBy } from "./powered-by";

const mark = "/assets/rustjx-logo.svg";
const guide = "/assets/brandkit.jpeg";

export default function BrandKit() {
  return <article className="container brand-kit">
    <header className="kit-heading">
      <div><h1>Brand Kit</h1><p>The RustJX mark, typefaces and guidelines for screen and print.</p></div>
      <a className="button primary" href={guide} download="RustJX-Brand-Guidelines.jpeg">Download guidelines <span aria-hidden="true">↓</span></a>
    </header>
    <section className="kit-section">
      <h2>Logo</h2>
      <div className="logo-pair">{["Primary", "Reversed"].map(label =>
        <figure key={label}>
          <div className={'logo-sample' + (label === 'Reversed' ? ' reversed' : '')}>
            <img src={mark} width="892" height="280" alt={label === "Primary" ? "Black RustJX mark on white" : "White RustJX mark on black"} />
          </div>
          <figcaption>{label}</figcaption>
        </figure>
      )}</div>
      <div className="logo-details">
        <p>Leave at least one logo stroke of clear space on every side. On the web, use the mark at 120 px wide or larger. For icons, use a minimum width of 24 px.</p>
        <div className="downloads">
          <a className="button secondary" href={mark} download>Download SVG</a>
          <a className="button secondary" href="/assets/rustjx-black-logo.png" download>Download PNG</a>
        </div>
      </div>
    </section>
    <PoweredBy />
    <div className="kit-specs">
      <section><h2>Palette</h2>
        <dl className="swatches">
          <div><dt><i className="black-swatch" />Black</dt><dd>#000000</dd></div>
          <div><dt><i />White</dt><dd>#FFFFFF</dd></div>
        </dl>
      </section>
      <section><h2>Typography</h2>
        <dl className="type-specs">
          <div><dt>Geist</dt><dd>Wordmark, headings and body text</dd></div>
          <div><dt>JetBrains Mono</dt><dd>Code and technical UI</dd></div>
        </dl>
      </section>
    </div>
  </article>;
}
