import type { ReactNode } from "react";
import { SiteShell } from "../media/site-shell";
import { CookieConsent } from "./cookie-consent";

export default function Layout({ children }: { children: ReactNode }) {
  return <CookieConsent><SiteShell>{children}</SiteShell></CookieConsent>;
}
