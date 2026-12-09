import { MobileSheet } from "./mobile-sheet";
export { MobileSheet };
import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";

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
      if (event.pointerType === "mouse" && window.matchMedia("(min-width: 761px) and (hover: hover)").matches) {
        openedByHover.current = !event.currentTarget.open;
        event.currentTarget.open = true;
      }
    }}
    onPointerLeave={event => {
      if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) {
        event.currentTarget.open = false;
      }
    }}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
    <summary className="menu-link" onClick={event => {
      if (event.detail > 0 && openedByHover.current && menu.current?.open) event.preventDefault();
      openedByHover.current = false;
    }}>Benchmarks</summary>
    <div className="benchmark-menu-links" onClick={event => {
      if ((event.target as Element).closest("a")) menu.current!.open = false;
    }}>
      <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/benchmarks/nextjs-16-5-go"}>RustJX, Go and TypeScript JSON handlers</a>
      <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/benchmarks/rustjx-0-2-3"}>RustJX 0.2.3 and Next.js under load</a>
      <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/#benchmarks"}>Build and memory benchmarks</a>
      <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/benchmarks/dynamic-ssr"}>10-minute SSR benchmark</a>
      <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/benchmarks"}>Boa and V8 comparison</a>
    </div>
  </details>;
}

export function SiteShell({ children, siteRoot = "" }: { children: ReactNode; siteRoot?: string }) {
  const header = useRef<HTMLElement>(null);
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
  </>;

  return <>
    <a className="skip" href="#content">Skip to content</a>
    <header ref={header} className="top">
      <nav className="bar" aria-label="Main navigation">
        <Brand href={siteRoot + "/"} />
        {links}
      </nav>
      <GitHubLink starBadge size={16} />
      <MobileSheet title="Main menu">
        <nav className="mobile-site-links" aria-label="Main navigation">{links}</nav>
        <GitHubLink starBadge size={16} />
      </MobileSheet>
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
        <a data-rustjx-link href="/blog">Blog</a>
        <a data-rustjx-link={siteRoot ? undefined : true} href={siteRoot + "/#benchmarks"}>Benchmarks</a>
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
      </nav>
    </div></footer>
  </>;
}
