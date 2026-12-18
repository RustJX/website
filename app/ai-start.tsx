import { useEffect, useRef, useState } from "react";

const prompt = `Help me build and deploy a RustJX app to RJX Cloud. Reply in my language. Before changing any files, check this workspace for an existing React web app to migrate.

Check package.json scripts and dependencies alongside actual page, route or browser entry files. Look in app/, pages/, src/ and workspace packages. A package.json or a collection of components alone is not enough. If you find several apps or the intended target is unclear, ask me which app to use.

Follow the project's instructions and https://rustjx.com/docs/getting-started/first-page. Check for stable Rust, Cargo and the RustJX CLI. If needed, install the CLI with cargo install cargo-rustjx --locked. Preserve my work and do not push to Git.

If the app already uses RustJX, work in place.

If you find a React web app built with another framework or toolchain, migrate it into a fresh sibling directory using cargo rustjx new with an unused name. Keep the original intact. Reuse its React components and styles. Map file-based routes, dynamic segments and nested layouts to RustJX. Move server-side data loading, form actions and API endpoints into Rust handlers. Preserve URLs, metadata, assets, authentication and client interactions. Keep secrets server-side. Compare key flows with the original and resolve any unsupported integrations with me before publishing.

If there is no web app, create a new RustJX app. Treat notes, text files and design assets as possible context for my idea. Leave them intact. Ask what to build only if the goal is unclear. Run cargo rustjx new my-app with an unused folder name and work inside it. Build a responsive first version in app/page.tsx and app/style.css, using Rust handlers for server data.

Build and test the app locally. Run cargo rustjx build and cargo test --locked, start the app and check the main routes and interactions. Keep Cargo.lock current and include package-lock.json for extra npm dependencies. Fix failures before deploying. Give me the local preview URL.

Deploy to RJX Cloud from the RustJX app root:

1. Review the upload, including uncommitted and ignored files under src, app, assets and public. Stop if it contains secrets or private data. Never print credentials.

2. On macOS or Linux, check that rjx --help identifies the RJX Cloud client. If missing, install it with cargo install rjx-cloud --locked. Never replace an unrelated rjx. Linux needs secret-tool and a running Secret Service.

3. Keep RJX_DEPLOY_TOKEN unset for these commands. Run rjx whoami. If needed, run rjx login and let me confirm the code in my browser. If I lack pilot access, show me how to request it at https://cloud.rustjx.com and pause the deployment.

4. Run rjx project list and check rjx.json. Confirm any unclear target with me. For a new project, suggest an available slug and run rjx project create <slug> once I approve. Set {"project":"<slug>","source":"<Cargo binary name>"} in rjx.json beside Cargo.toml, preserving other settings. Use real values throughout.

5. Run rjx status <slug>. Show me the public URL and current release. For the first release run rjx deploy. Before replacing a live app, confirm the target with me and use rjx deploy --previous <current-release-id>. If it fails or times out, check rjx status <slug> and rjx logs <slug> before retrying.

6. Verify that https://<slug>.rjx.app serves the expected page over HTTPS. Return the live URL and release ID, or explain what blocked deployment and how to resume.`;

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

function PromptPreview() {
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
      <p id="ai-hint">Paste this prompt into your coding agent to migrate an existing React app or start a new RustJX project, then deploy to RJX Cloud.</p>
      <PromptPreview />
    </div>
  </dialog>;
}
