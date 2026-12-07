import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

type Choice = "accepted" | "declined";
const preferenceKey = "rustjx.analytics-consent.v1";
const containerId = "GTM-K8FJDXZ9";
let inMemoryChoice: Choice | null = null;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function readChoice(): Choice | null {
  try {
    const saved = window.localStorage.getItem(preferenceKey);
    return saved === "accepted" || saved === "declined" ? saved : null;
  } catch {
    return inMemoryChoice;
  }
}

function applyChoice(choice: Choice | null) {
  const scriptId = "rustjx-tag-manager";
  if (document.getElementById(scriptId)) {
    if (choice !== "accepted") {
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
      window.location.reload();
    }
    return;
  }
  if (choice !== "accepted") return;

  window.dataLayer ??= [];
  window.gtag ??= function () { window.dataLayer!.push(arguments); };
  window.gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = scriptId;
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=" + containerId;
  document.head.appendChild(script);
}

const Preferences = createContext<{ choice: Choice | null; choose: (next: Choice) => void }>({
  choice: null, choose: () => {},
});

export function CookieSettings() {
  const { choice, choose } = useContext(Preferences);
  return <div className="analytics-choice" role="group" aria-label="Google Analytics">
    <button type="button" aria-pressed={choice === "accepted"} onClick={() => choose("accepted")}>On</button>
    <button type="button" aria-pressed={choice !== "accepted"} onClick={() => choose("declined")}>Off</button>
  </div>;
}

export function CookieConsent({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function restore() {
      const current = readChoice();
      setChoice(current);
      setVisible(current === null);
      applyChoice(current);
    }
    function sync(event: StorageEvent) {
      if (event.key === preferenceKey || event.key === null) restore();
    }
    restore();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  function choose(next: Choice) {
    inMemoryChoice = next;
    try { window.localStorage.setItem(preferenceKey, next); } catch { /* Keep this choice for the current document. */ }
    setChoice(next);
    setVisible(false);
    applyChoice(next);
  }

  return <Preferences.Provider value={{ choice, choose }}>
    {children}
    {visible && <section className="cookie-banner" aria-labelledby="cookie-banner-title">
      <h2 id="cookie-banner-title">Analytics cookies</h2>
      <p>May we use analytics to see which pages people read? You can change your choice in our <a href="/cookies">cookie settings</a>.</p>
      <div className="cookie-actions">
        <button type="button" onClick={() => choose("declined")}>Decline</button>
        <button type="button" onClick={() => choose("accepted")}>Allow analytics</button>
      </div>
    </section>}
  </Preferences.Provider>;
}
