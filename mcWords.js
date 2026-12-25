// The words of each public page, put in its HTML when the app is built, so search engines, AI helpers and anyone whose
// browser doesn't run scripts can read them. In every other browser they're taken out before the page is drawn, and the
// app shows the real page.
//
// This file is the same in every app on michaelcaffrey.ai. Each app's own words are in pageWords.js, next to it.
// Only words that are on the page itself belong there: when a page's words change, change them there too.

const HUB = "https://www.michaelcaffrey.ai";
// In the order of the cards on michaelcaffrey.ai
const APPS = [
  ["lotero", "Lotero"],
  ["domvs", "DOMVS"],
  ["littlesteps", "Little Steps"],
  ["shelflife", "ShelfLife"],
  ["tripforge", "TripForge"],
  ["homesked", "HomeSked"],
  ["cellarlife", "CellarLife"],
  ["21mhotel", "The 21M Hotel"],
  ["dollardecay", "DollarDecay"],
];

export const esc = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const h1 = (text) => `<h1>${esc(text)}</h1>`;
export const h2 = (text) => `<h2>${esc(text)}</h2>`;
export const h3 = (text) => `<h3>${esc(text)}</h3>`;
export const p = (text) => `<p>${esc(text)}</p>`;
export const a = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
// Each item is HTML, so it can hold a link: esc() plain text first
export const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

// What the footer on every page links to
const footer = (app) => `<footer>${app === "hub" ? "" : `<p>More from ${a(`${HUB}/`, "michaelcaffrey.ai")}</p>${
  list(APPS.filter(([host]) => host !== app).map(([host, name]) => a(`https://${host}.michaelcaffrey.ai/`, name)))}`
}<p>${a(`${HUB}/privacy`, "Privacy")} ${a(`${HUB}/terms`, "Terms")} ${a(`${HUB}/account`, "Account")}</p></footer>`;

// Plain on purpose: only a browser with no scripts ever shows it
const STYLE = "@media (scripting: enabled) { #mc-words { display: none } } "
  + "#mc-words { max-width: 44rem; margin: 0 auto; padding: 2rem 1.25rem; font: 1rem/1.6 system-ui, sans-serif; color: #1d1c1a; background: #fff } "
  + "#mc-words a { color: #0b4fb3 } #mc-words :is(h1, h2, h3) { margin: 1.2em 0 0.4em; line-height: 1.25; font-weight: 700 } "
  + "#mc-words h1 { font-size: 2rem } #mc-words h2 { font-size: 1.4rem } #mc-words h3 { font-size: 1.1rem } "
  + "#mc-words p { margin: 0.6em 0 } #mc-words ul { margin: 0.6em 0; padding-left: 1.4em; list-style: disc } #mc-words :is(th, td) { padding: 0.1em 1em 0.1em 0; text-align: left }";

/** A page's HTML with its words in it, just before the app's own place (#root). `words` is HTML. */
export function withWords(html, app, words) {
  const at = html.indexOf('<div id="root"');
  if (at < 0) throw new Error('mcWords.js: this page has no <div id="root">');
  return `${html.slice(0, at)}<div id="mc-words"><style>${STYLE}</style><main>${words}</main>${footer(app)}</div>
    <script>document.getElementById("mc-words").remove()</script>
    ${html.slice(at)}`;
}

/** The Vite plugin. `pages` is { "index.html": words, … }: every HTML file the app builds has to be in it. */
export function mcWords(app, pages) {
  return {
    name: "mc-words",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, { path }) {
        const file = path.replace(/^\/+/, "");
        if (!pages[file]) throw new Error(`pageWords.js has no words for ${file}`);
        return withWords(html, app, pages[file]);
      },
    },
  };
}
