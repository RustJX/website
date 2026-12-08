import { CookieSettings } from "../cookie-consent";

export default function Cookies() {
  return <article className="container policy">
    <h1>Cookies</h1>
    <p>You can read the entire site with analytics turned off. This page explains what your browser stores and lets you change your choice.</p>
    <h2>Analytics preferences</h2>
    <CookieSettings />
    <p>When analytics is on, we load Google Analytics 4 through Google Tag Manager to count visits and see which pages people read. If you withdraw permission later, the page reloads with analytics off. You can delete existing cookies in your browser settings.</p>
    <p>We save your choice in this browser’s local storage so it applies on future visits. Clearing site data resets your choice.</p>
    <h2>Google Analytics cookies</h2>
    <p>After you give permission, Google Analytics can store two first-party cookies for this site in your browser.</p>
    <table className="cookie-table" aria-label="Google Analytics cookies">
      <thead><tr><th scope="col">Cookie</th><th scope="col">Purpose</th><th scope="col">Default lifetime</th></tr></thead>
      <tbody>
        <tr>
          <th scope="row"><code>_ga</code></th>
          <td>Stores a random browser identifier so Analytics can recognize a returning visitor.</td>
          <td>2 years</td>
        </tr>
        <tr>
          <th scope="row"><code>_ga_5MJNSSFKW2</code></th>
          <td>Groups pages viewed during the same visit into a session.</td>
          <td>2 years</td>
        </tr>
      </tbody>
    </table>
    <p>A return visit can renew them, and your browser may expire them sooner. <a href="https://support.google.com/analytics/answer/11397207" target="_blank" rel="noopener noreferrer">Google’s guide to Analytics cookies</a>.</p>
    <h2>Temporary page state</h2>
    <p>When you select a file in the home page example, the selection stays in memory. Reloading the page opens the default file again. The site does not write this preference to local storage or session storage.</p>
    <p>The documentation menu saves its scroll position and expanded categories in session storage. This lets you return to the same place after reloading or revisiting the docs in that tab.</p>
    <h2>Cached files</h2>
    <p>Your browser may cache files such as fonts, logos and stylesheets so it can reuse them. You can remove these copies with your browser’s clear-cache control.</p>
    <p>Read the <a href="/privacy">Privacy Policy</a> for more about what happens when you visit.</p>
  </article>;
}
