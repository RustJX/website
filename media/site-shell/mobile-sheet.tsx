import { type ReactNode, useEffect, useId, useRef, useState } from "react";

export function MobileSheet({ title, label, children }: {
  title: string;
  label?: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = panel.current!;
    const mobile = window.matchMedia("(max-width: 760px)");
    const close = () => { if (dialog.open) dialog.close(); };
    const resize = () => { if (!mobile.matches) close(); };
    mobile.addEventListener("change", resize);
    window.addEventListener("popstate", close);
    window.addEventListener("pagehide", close);
    return () => {
      mobile.removeEventListener("change", resize);
      window.removeEventListener("popstate", close);
      window.removeEventListener("pagehide", close);
    };
  }, []);

  return <>
    <button type="button" className="mobile-sheet-trigger" aria-label={label || title}
      aria-haspopup="dialog" aria-controls={id} aria-expanded={open}
      onClick={() => { panel.current!.showModal(); setOpen(true); }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M3 6h18M3 12h18M3 18h18" />
      </svg>
      {label}
    </button>
    <dialog ref={panel} id={id} className="mobile-sheet" aria-labelledby={id + "-title"}
      onClose={() => setOpen(panel.current?.open ?? false)}
      onClick={event => {
        if (event.target === event.currentTarget || (event.target as Element).closest("a[href]")) {
          event.currentTarget.close();
        }
      }}>
      <div className="mobile-sheet-body">
        <div className="mobile-sheet-heading">
          <strong id={id + "-title"}>{title}</strong>
          <button type="button" aria-label={`Close ${title.toLowerCase()}`} onClick={() => panel.current!.close()}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        {open && children}
      </div>
    </dialog>
  </>;
}
