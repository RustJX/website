import { useEffect, useRef, useState } from "react";

const setup = `Reply in my language. Use https://rustjx.com/docs/getting-started/first-page and the project's instructions. Check for stable Rust, Cargo and the RustJX CLI. If needed, install the CLI with cargo install cargo-rustjx --locked. Never overwrite existing work or push to Git.`;

const deploy = `Build and test the app locally. Run cargo rustjx build and cargo test --locked, start the app and check the main routes and interactions. Keep Cargo.lock current and include package-lock.json for extra npm dependencies. Fix failures before deploying. Give me the local preview URL.

Deploy to RJX Cloud from the RustJX app root:

1. Review the upload, including uncommitted and ignored files under src, app, assets and public. Stop if it contains secrets or private data. Never print credentials.

2. On macOS or Linux, check that rjx --help identifies the RJX Cloud client. If missing, install it with cargo install rjx-cloud --locked. Never replace an unrelated rjx. Linux needs secret-tool and a running Secret Service.

3. Keep RJX_DEPLOY_TOKEN unset for these commands. Run rjx whoami. If needed, run rjx login and let me confirm the code in my browser. If I lack pilot access, show me how to request it at https://cloud.rustjx.com and pause the deployment.

4. Run rjx project list and check rjx.json. Confirm any unclear target with me. For a new project, suggest an available slug and run rjx project create <slug> once I approve. Set {"project":"<slug>","source":"<Cargo binary name>"} in rjx.json beside Cargo.toml, preserving other settings. Use real values throughout.

5. Run rjx status <slug>. Show me the public URL and current release. For the first release run rjx deploy. Before replacing a live app, confirm the target with me and use rjx deploy --previous <current-release-id>. If it fails or times out, check rjx status <slug> and rjx logs <slug> before retrying.

6. Verify that https://<slug>.rjx.app serves the expected page over HTTPS. Return the live URL and release ID, or explain what blocked deployment and how to resume.`;

const prompts = {
  new: `Build a new RustJX app and deploy it to RJX Cloud. If I haven't described my idea yet, ask me what to build in one short question.

${setup}

Run cargo rustjx new my-app with a fresh folder name, then work inside it. Replace the starter in app/page.tsx, style it in app/style.css and add Rust handlers for server data. Build a working, responsive first version of my idea.

${deploy}`,
  convert: `Convert the project in this folder to RustJX and deploy the converted app to RJX Cloud. Inspect the routes, UI, assets, APIs, authentication, data sources and tests first. Summarize what needs to change.

${setup}

If this is already a RustJX app, work in place. Otherwise run cargo rustjx new my-app in a fresh sibling directory and keep the original intact. Port pages and layouts to TSX and server logic to Rust handlers. Preserve URLs, metadata, styling, accessibility and behavior. Keep secrets server-side. Compare key flows with the original and resolve any unsupported integrations with me before publishing. Deploy only the converted app.

${deploy}`,
};

export function StartActions({ onStart }: { onStart: () => void }) {
  return <div className="start-actions">
    <button className="button ai-start" type="button" aria-haspopup="dialog" onClick={onStart}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M9 3C10 10 11 11 18 12C11 13 10 14 9 21C8 14 7 13 0 12C7 11 8 10 9 3ZM19 0Q19.5 4.5 24 5Q19.5 5.5 19 10Q18.5 5.5 14 5Q18.5 4.5 19 0ZM19 15Q19.5 18.5 23 19Q19.5 19.5 19 23Q18.5 19.5 15 19Q18.5 18.5 19 15Z" />
      </svg>
      Start with AI
    </button>
    <a data-rustjx-link className="button first-page" href="/docs/getting-started/first-page">Build your first page <span aria-hidden="true">→</span></a>
  </div>;
}

function PromptPreview({ prompt }: { prompt: string }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("Copied");
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus("Use your device’s Copy command.");
    }
  }

  return <>
    <textarea ref={field} readOnly aria-label="Prompt for your coding agent" value={prompt} />
    <div className="ai-copy">
      <span role="status">{status || <>Deploying requires <a href="https://cloud.rustjx.com" target="_blank" rel="noopener noreferrer">RJX Cloud</a> pilot access.</>}</span>
      <button type="button" className="button primary" onClick={copy}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {status === "Copied" ? <path d="m5 12 4 4L19 6" /> : <>
            <rect x="8" y="8" width="12" height="13" rx="2" />
            <path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2" />
          </>}
        </svg>
        Copy prompt
      </button>
    </div>
  </>;
}

export function AiStartDialog({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<keyof typeof prompts>("new");
  useEffect(() => {
    panel.current!.showModal();
  }, []);

  return <dialog ref={panel} className="ai-dialog" aria-labelledby="ai-title" aria-describedby="ai-hint"
    onClose={onClose} onClick={event => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}>
    <div className="ai-body">
      <div className="ai-heading">
        <h2 id="ai-title">Start with AI</h2>
        <button type="button" aria-label="Close dialog" onClick={() => panel.current?.close()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <p id="ai-hint">Paste this prompt into your coding agent to build with RustJX and deploy to RJX Cloud.</p>
      <select aria-label="Project type" value={mode} onChange={event => setMode(event.target.value as keyof typeof prompts)}>
        <option value="new">New project</option>
        <option value="convert">Convert existing project</option>
      </select>
      <PromptPreview key={mode} prompt={prompts[mode]} />
    </div>
  </dialog>;
}
