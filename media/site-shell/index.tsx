import { MobileSheet } from "./mobile-sheet";
export { MobileSheet };
import { benchmarks, formatDate } from "../../app/benchmarks/catalog";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

function Brand({ href }: { href: string }) {
  return <a className="brand" data-rustjx-link={href === "/" ? true : undefined} href={href} aria-label="RustJX home">
    <picture><img src="/assets/rustjx-logo.svg" width="60" height="19" alt="" /></picture>
    <span>RustJX</span>
  </a>;
}

function GitHubLink({ starBadge = false, size = 22 }: { starBadge?: boolean; size?: number }) {
  const label = starBadge ? "Star RustJX on GitHub" : "RustJX on GitHub";
  return <a className={starBadge ? "github-star" : undefined} href="https://github.com/RustJX/rustjx" target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.47 7.47 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
    {starBadge && <span>Star<span className="star-caption"> us on GitHub</span></span>}
  </a>;
}

function CommunityLinks() {
  return <>
    <a className="community-link" href="https://discord.gg/W5d7fF2rq" target="_blank" rel="noopener noreferrer"
      aria-label="Join RustJX on Discord" title="Join RustJX on Discord">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M20.32 4.37A19.8 19.8 0 0 0 15.4 2.85l-.61 1.24a18.4 18.4 0 0 0-5.58 0L8.6 2.85a19.8 19.8 0 0 0-4.92 1.52C.57 9.02-.27 13.55.15 18.01a19.8 19.8 0 0 0 6.04 3.06l1.23-2a13 13 0 0 1-1.91-.92l.47-.37a14.1 14.1 0 0 0 12.04 0l.47.37c-.61.36-1.25.67-1.91.92l1.23 2a19.8 19.8 0 0 0 6.04-3.06c.5-5.17-.86-9.66-3.53-13.64ZM8.1 14.94a2.14 2.38 0 1 1 0-4.76 2.14 2.38 0 0 1 0 4.76Zm7.8 0a2.14 2.38 0 1 1 0-4.76 2.14 2.38 0 0 1 0 4.76Z" />
      </svg>
    </a>
    <a className="community-link" href="https://join.slack.com/t/rustjx/shared_invite/zt-4l04k4hyf-om3K_VIc92QD05LxUzKw5Q" target="_blank" rel="noopener noreferrer"
      aria-label="Join RustJX on Slack" title="Join RustJX on Slack">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {[0, 90, 180, 270].map(angle =>
          <path key={angle} transform={`rotate(${angle} 12 12)`} d="M11.4 5.4H8.7a2.7 2.7 0 1 1 2.7-2.7ZM2.7 6h6a2.7 2.7 0 1 1 0 5.4h-6a2.7 2.7 0 1 1 0-5.4Z" />)}
      </svg>
    </a>
  </>;
}

const LATEST_BENCHMARKS = benchmarks.slice(0, 3);
const desktopHover = "(min-width: 761px) and (hover: hover)";

// Inside the mobile header menu, the submenu grows and shrinks instead of appearing at once.
function animateMobileToggle(details: HTMLDetailsElement) {
  const panel = details.querySelector<HTMLElement>(".benchmark-menu-links");
  if (!panel || !details.closest(".bar-links-inner")) return false;
  if (!window.matchMedia("(max-width: 760px) and (prefers-reduced-motion: no-preference)").matches) return false;
  panel.getAnimations().forEach(animation => animation.cancel());
  const opening = !details.open || details.dataset.closing === "true";
  delete details.dataset.closing;
  details.open = true;
  const style = window.getComputedStyle(panel);
  const full = { height: panel.offsetHeight + "px", paddingTop: style.paddingTop, paddingBottom: style.paddingBottom, marginBottom: style.marginBottom, opacity: 1 };
  const empty = { height: "0px", paddingTop: "0px", paddingBottom: "0px", marginBottom: "0px", opacity: 0 };
  panel.style.overflow = "hidden";
  if (!opening) details.dataset.closing = "true";
  const animation = panel.animate(opening ? [empty, full] : [full, empty],
    { duration: opening ? 280 : 220, easing: "cubic-bezier(.2, .8, .2, 1)", fill: opening ? "none" : "forwards" });
  animation.onfinish = () => {
    panel.style.overflow = "";
    if (!opening) {
      delete details.dataset.closing;
      details.open = false;
      animation.cancel();
    }
  };
  return true;
}

function BenchmarkMenu({ siteRoot }: { siteRoot: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const openedByHover = useRef(false);
  useEffect(() => {
    const panel = menu.current!;
    const outside = (event: PointerEvent) => {
      if (!panel.contains(event.target as Node)) panel.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !panel.open) return;
      event.preventDefault();
      if (panel.contains(document.activeElement)) panel.querySelector("summary")?.focus();
      panel.open = false;
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return <details className="benchmark-menu" ref={menu}
    onPointerEnter={event => {
      if (event.pointerType === "mouse" && window.matchMedia(desktopHover).matches) {
        openedByHover.current = !event.currentTarget.open;
        event.currentTarget.open = true;
      }
    }}
    onPointerLeave={event => {
      if (event.pointerType === "mouse" && window.matchMedia(desktopHover).matches && !event.currentTarget.contains(document.activeElement)) {
        event.currentTarget.open = false;
      }
    }}
    onBlur={event => {
      // A touch can blur the summary before the tapped link receives its click.
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
    <summary className="menu-link" onClick={event => {
      if (animateMobileToggle(menu.current!)) {
        event.preventDefault();
        return;
      }
      if (event.detail > 0 && openedByHover.current && menu.current?.open) event.preventDefault();
      openedByHover.current = false;
    }}>Benchmarks</summary>
    <div className="benchmark-menu-links">
      <div className="benchmark-menu-head">
        <span className="benchmark-menu-label">Latest benchmarks</span>
        <a className="benchmark-menu-all" aria-label="View all benchmarks" data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/benchmarks/all"}>
          View all <span aria-hidden="true">→</span>
        </a>
      </div>
      <div className="benchmark-menu-cards">
        {LATEST_BENCHMARKS.map(item =>
          <a key={item.href} className="benchmark-card" data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + item.href}>
            <time dateTime={item.published}>{formatDate(item.published, true)}</time>
            <span>{item.title}</span>
          </a>)}
        <a className="benchmark-card benchmark-card-all" aria-label="View all benchmarks" data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/benchmarks/all"}>
          <span>View all</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
      </div>
    </div>
  </details>;
}

export function SiteShell({ children, siteRoot = "" }: { children: ReactNode; siteRoot?: string }) {
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const navId = useId();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const bar = header.current!;
    const mobile = window.matchMedia("(max-width: 760px)");
    const close = () => setMenuOpen(false);
    const outside = (event: PointerEvent) => { if (!bar.contains(event.target as Node)) close(); };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      close();
      toggle.current?.focus();
    };
    const resize = () => { if (!mobile.matches) close(); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    mobile.addEventListener("change", resize);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      mobile.removeEventListener("change", resize);
      window.removeEventListener("popstate", close);
    };
  }, [menuOpen]);
  useLayoutEffect(() => {
    const bar = header.current!;
    function syncHeader() {
      const inset = parseFloat(window.getComputedStyle(bar).top) || 0;
      document.documentElement.style.setProperty("--site-header-height", (bar.offsetHeight + inset) + "px");
    }

    function syncSurface() {
      bar.toggleAttribute("data-scrolled", window.scrollY > 0);
    }

    syncHeader();
    syncSurface();
    const size = window.ResizeObserver && new window.ResizeObserver(syncHeader);
    size?.observe(bar);
    window.addEventListener("scroll", syncSurface, { passive: true });
    window.addEventListener("pageshow", syncSurface);
    return () => {
      size?.disconnect();
      window.removeEventListener("scroll", syncSurface);
      window.removeEventListener("pageshow", syncSurface);
    };
  }, []);

  const links = <>
    <a className="menu-link" data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/docs"}>Docs</a>
    <a className="menu-link" data-rustjx-link aria-current={siteRoot ? "location" : undefined} href="/blog">Blog</a>
    <a className="menu-link" data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/changelog"}>Changelog</a>
    <BenchmarkMenu siteRoot={siteRoot} />
    <a className="menu-link" href="https://cloud.rustjx.com" target="_blank" rel="noopener noreferrer">Cloud Hosting</a>
  </>;

  const community = <div className="bar-community">
    <CommunityLinks />
    <GitHubLink starBadge size={16} />
  </div>;

  return <>
    <a className="skip" href="#content">Skip to content</a>
    <header ref={header} className="top" data-menu-open={menuOpen || undefined}>
      <nav className="bar" id={navId} aria-label="Main navigation" onClick={event => {
        const link = (event.target as Element).closest("a[href]");
        if (!link) return;
        const submenu = link.closest<HTMLDetailsElement>(".benchmark-menu");
        if (menuOpen || submenu) {
          // Allow native and RustJX link activation before hiding the target.
          window.requestAnimationFrame(() => {
            if (submenu) submenu.open = false;
            if (menuOpen) setMenuOpen(false);
          });
        }
      }}>
        <Brand href={siteRoot + "/"} />
        <div className="bar-links"><div className="bar-links-inner">
          {links}
          {community}
        </div></div>
      </nav>
      {community}
      <button ref={toggle} type="button" className="mobile-sheet-trigger site-menu-toggle"
        aria-label={menuOpen ? "Close main menu" : "Open main menu"} aria-controls={navId} aria-expanded={menuOpen}
        onClick={() => setMenuOpen(open => !open)}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />
        </svg>
      </button>
    </header>
    <main id="content">{children}</main>
    <footer><div className="container footer">
      <div className="footer-brand">
        <small>© 2026 RustJX contributors<br />Built with RustJX</small>
        <a className="footer-badge" href="https://inkspect.ai/?utm_source=rustjx&utm_medium=referral&utm_campaign=footer_badge" target="_blank" rel="noopener noreferrer">
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet="https://inkspect.ai/brand/powered-by-inkspect-dark.svg" />
            <img src="https://inkspect.ai/brand/powered-by-inkspect-light.svg" alt="Powered by Inkspect" width="150" height="33" />
          </picture>
        </a>
      </div>
      <nav className="footer-nav" aria-labelledby="footer-resources">
        <span className="footer-label" id="footer-resources">Resources</span>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/docs"}>Docs</a>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/docs/getting-started/first-page"}>Getting started</a>
        <a href="https://cloud.rustjx.com" target="_blank" rel="noopener noreferrer">RJX Cloud</a>
        <a data-rustjx-link href="/blog">Blog</a>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/benchmarks/all"}>Benchmarks</a>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/brandkit"}>Brand Kit</a>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/changelog"}>Changelog</a>
      </nav>
      <nav className="footer-nav" aria-labelledby="footer-legal">
        <span className="footer-label" id="footer-legal">Legal</span>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/privacy"}>Privacy Policy</a>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/terms"}>Terms</a>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/cookies"}>Cookies</a>
      </nav>
      <nav className="footer-social" aria-labelledby="footer-follow">
        <span id="footer-follow" className="footer-label">Follow us</span>
        <GitHubLink size={20} />
        <a href="https://x.com/rustjxdev" target="_blank" rel="me noopener noreferrer" aria-label="X · @rustjxdev" title="X · @rustjxdev">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
          </svg>
        </a>
        <a href="https://bsky.app/profile/rustjx.com" target="_blank" rel="me noopener noreferrer" aria-label="Bluesky · @rustjx.com" title="Bluesky · @rustjx.com">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026" />
          </svg>
        </a>
        <a href="https://www.instagram.com/rustjxdev/" target="_blank" rel="me noopener noreferrer" aria-label="Instagram · @rustjxdev" title="Instagram · @rustjxdev">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="6" />
            <circle cx="12" cy="12" r="4.8" />
            <circle cx="18" cy="6" r="1.3" fill="currentColor" stroke="none" />
          </svg>
        </a>
        <CommunityLinks />
      </nav>
    </div></footer>
  </>;
}
