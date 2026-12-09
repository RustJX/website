import { useRef, useState } from "react";

const placements = {
  "Where I paste the HTML": "",
  "Bottom right": "position:fixed;bottom:16px;right:16px;z-index:1000;",
  "Bottom left": "position:fixed;bottom:16px;left:16px;z-index:1000;",
} as const;
type Placement = keyof typeof placements;

function badgeHtml(placement: Placement, assetOrigin: string) {
  return `<a href="https://rustjx.com/" target="_blank" rel="noopener noreferrer" style="${placements[placement]}display:inline-flex;align-items:center;gap:10px;padding:8px 12px;border:1px solid #ccc;border-radius:8px;background:#fff;color:#000;font:600 13px/1.2 system-ui,sans-serif;text-decoration:none;white-space:nowrap;">
  <img src="${assetOrigin}/assets/rustjx-logo.svg" alt="" width="48" height="15" style="display:block;width:48px;height:auto;">
  <span>Powered by RustJX</span>
</a>`;
}

export function PoweredBy() {
  const [placement, setPlacement] = useState<Placement>("Where I paste the HTML");
  const [status, setStatus] = useState("");
  const code = useRef<HTMLTextAreaElement>(null);
  const snippet = badgeHtml(placement, "https://rustjx.com");

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setStatus("Copied");
    } catch {
      code.current?.focus();
      code.current?.select();
      setStatus("Use your device’s Copy command.");
    }
  }

  return <section className="kit-section kit-badge" aria-labelledby="powered-by">
    <h2 id="powered-by">Powered by RustJX</h2>
    <p>Choose where the badge appears, then paste the HTML into your site.</p>
    <div className="badge-builder">
      <div className="badge-preview" aria-label="Badge preview" role="group"
        dangerouslySetInnerHTML={{ __html: badgeHtml(placement, "") }} />
      <div className="badge-controls">
        <label>Position <select value={placement} onChange={event => {
          setPlacement(event.target.value as Placement);
          setStatus("");
        }}>
          {Object.keys(placements).map(label => <option key={label}>{label}</option>)}
        </select></label>
        <textarea aria-label="Badge HTML" ref={code} readOnly value={snippet} rows={5} spellCheck={false} />
        <div className="badge-actions">
          <button type="button" className="button secondary" onClick={copySnippet}>Copy HTML</button>
          <span role="status">{status}</span>
        </div>
      </div>
    </div>
  </section>;
}
