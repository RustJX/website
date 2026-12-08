import { useRef, useState } from "react";

const prompt = `Help me build my first web page with RustJX. Ask me what I’d like the page to show, then build it for me. Use plain language and reply in the language I use.

Check whether stable Rust, Cargo and Bun are available. Install any missing tools using the official instructions for my system. If a step needs my help, tell me exactly what to do.

Install the RustJX CLI with \`cargo install cargo-rustjx --locked\` if needed. Create the starter with \`cargo rustjx new my-app\`, choosing a fresh folder name if my-app already exists. From the new project folder, edit app/page.tsx to match my idea and run \`cargo rustjx dev\`. Use https://rustjx.com/docs/getting-started/first-page for reference.

Check that the running page shows what I asked for. Keep it running and give me the link I can open to see it. Tell me where you saved the project and how to start it again later.`;

export function StarterPrompt() {
  const promptText = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("Copied");
    } catch {
      const selection = window.getSelection();
      if (selection && promptText.current) {
        const range = document.createRange();
        range.selectNodeContents(promptText.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setStatus("Use your device’s Copy command.");
    }
  }

  return <>
    <pre className="starter-prompt" ref={promptText} tabIndex={0}>{prompt}</pre>
    <div className="prompt-actions">
      <button type="button" onClick={copyPrompt}>Copy prompt</button>
      <span role="status">{status}</span>
    </div>
  </>;
}
