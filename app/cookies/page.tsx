export default function Cookies() {
  return <article className="container policy">
    <h1>Cookies</h1>
    <p>The RustJX website does not set cookies. You can block cookies in your browser and still read the documentation, switch between code examples and download the brand files.</p>
    <h2>Temporary page state</h2>
    <p>When you select a file in the home page example, the selection stays in memory. Reloading the page opens the default file again. The site does not write this preference to local storage or session storage.</p>
    <p>The documentation menu saves its scroll position and expanded categories in session storage. This lets you return to the same place after reloading or revisiting the docs in that tab.</p>
    <h2>Cached files</h2>
    <p>Your browser may cache files such as fonts, logos and stylesheets so it can reuse them. You can remove these copies with your browser’s clear-cache control.</p>
    <p>Read the <a href="/privacy">Privacy Policy</a> for more about what happens when you visit.</p>
  </article>;
}
