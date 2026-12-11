// The michaelcaffrey.ai shell: the same strip, footer and account button in every app at *.michaelcaffrey.ai.
//
// This file is the same in every app: michaelcaffrey.ai, Lotero, DOMVS, Little Steps, ShelfLife, TripForge, HomeSked,
// The 21M Hotel and DollarDecay. It sits beside mcAccount.js, its only import, so it works in any of them, with React
// or without. To change it, change it in one, then copy it to all the others. SHARED-SHELL.md, in michaelcaffrey.ai,
// says where each copy is and where each app puts the tags.
//
// Importing it once adds these tags:
//
//   <mc-bar app="tripforge"></mc-bar>
//     The strip at the very top of the page: "← michaelcaffrey.ai", an Apps menu with the other apps, and the account
//     button: "Sign in", or your initial once you're signed in. Both open the account page, which brings you back. It
//     scrolls away with the page. In an installed app (opened from the home screen) it stays out of the way: the
//     phone's own bar is up there, and its links would leave the app.
//   <mc-footer app="tripforge"></mc-footer>
//     The footer at the very end: the other apps, then Privacy · Terms · Account · michaelcaffrey.ai. Whatever is put
//     inside it (a disclaimer, say) shows above them. An element with slot="links" goes in the row of links (for two,
//     put <span slot="links">·</span> between them: it's drawn like the row's other dots). It's a
//     black band, like the strip; tone="inline" leaves out the band and takes the colours around it, for the end of a
//     settings screen.
//   <mc-loading label="Loading your trips"></mc-loading>
//     The same loading sign in every app: three dots and what's loading, said to screen readers too. With `quiet`
//     only screen readers hear the words; with `block` it's centred, with room around it.
//   <mc-empty heading="No trips yet">What to do about it.<button slot="action">Plan a trip</button></mc-empty>
//     The same "nothing here yet" in every app: a heading, a line and what to do. `level` is the heading's level (2).
//
//   app   This app: lotero, domvs, littlesteps, shelflife, tripforge, homesked, 21mhotel or dollardecay. It's left out of
//         the lists. Without it, it's worked out from the address.
//   lang  "en" or "es". Without it, the page's language (<html lang>), and it follows when that changes.
//
// A screen that fills the whole window (a game, a 3D room, a workspace) gets data-mc-scene on its outermost element.
// While it's on the page, the strip and the footer step aside.
//
// The design tokens are CSS variables on the page (:root), for the apps' own CSS too: --mc-tap (the smallest size for
// anything to tap), --mc-focus-width, --mc-focus-offset and --mc-focus-color (the keyboard focus ring), --mc-text-xs to
// --mc-text-3xl (one type scale), and the two colours, --mc-orange and --mc-black. The shell's own parts use them.
// --mc-bar-height is how tall the strip is right now (0px when there's none, or it's out of the way), for a screen that
// has to fit the window: height: calc(100dvh - var(--mc-bar-height)).
//
// The account button needs nothing from the app. It reads the sign-in mcAccount.js keeps (never a Lotero guest's), and
// looks again every two seconds while the page is in view, and whenever the page is looked at again.

import { HUB_URL, accountPageUrl, legalLinks, sharedAccountEmail } from "./mcAccount.js";

// The apps, in the order of the cards on michaelcaffrey.ai. Each icon is the one on michaelcaffrey.ai.
export const APPS = [
  {
    id: "lotero",
    name: "Lotero",
    url: "https://lotero.michaelcaffrey.ai/",
    icon: "lotero.webp",
    line: { en: "Lotería for game night", es: "Lotería para la noche de juegos" },
  },
  {
    id: "domvs",
    name: "DOMVS",
    url: "https://domvs.michaelcaffrey.ai/",
    icon: "domvs.webp",
    line: { en: "House hunting in ancient Rome", es: "Buscar casa en la antigua Roma" },
  },
  {
    id: "littlesteps",
    name: "Little Steps",
    url: "https://littlesteps.michaelcaffrey.ai/",
    icon: "little-steps.webp",
    line: { en: "Your children's milestones and memories", es: "Los logros y recuerdos de tus hijos" },
  },
  {
    id: "shelflife",
    name: "ShelfLife",
    url: "https://shelflife.michaelcaffrey.ai/",
    icon: "shelflife.webp",
    line: { en: "Your books, reading journal and book club", es: "Tus libros, tu diario de lectura y tu club" },
  },
  {
    id: "tripforge",
    name: "TripForge",
    url: "https://tripforge.michaelcaffrey.ai/",
    icon: "tripforge.webp",
    line: { en: "Your whole trip in one place", es: "Todo tu viaje en un solo lugar" },
  },
  {
    id: "homesked",
    name: "HomeSked",
    url: "https://homesked.michaelcaffrey.ai/",
    icon: "homesked.webp",
    line: { en: "Everything you own, maintained", es: "Todo lo que tienes, bien cuidado" },
  },
  {
    id: "21mhotel",
    name: "The 21M Hotel",
    url: "https://21mhotel.michaelcaffrey.ai/",
    icon: "21m-hotel.webp",
    line: { en: "Twenty-one million floors, one fire", es: "Veintiún millones de pisos, un fuego" },
  },
  {
    id: "dollardecay",
    name: "DollarDecay",
    url: "https://dollardecay.michaelcaffrey.ai/",
    icon: "dollar-decay.webp",
    line: { en: "What your dollar is really worth", es: "Lo que de verdad vale tu dólar" },
  },
];

// The design tokens (see the top).
export const TOKENS = {
  "--mc-orange": "#f7931a",
  "--mc-black": "#000",
  "--mc-tap": "44px",
  "--mc-focus-width": "2px",
  "--mc-focus-offset": "2px",
  "--mc-focus-color": "#f7931a",
  "--mc-text-xs": "0.75rem",
  "--mc-text-sm": "0.875rem",
  "--mc-text-md": "1rem",
  "--mc-text-lg": "1.25rem",
  "--mc-text-xl": "1.5625rem",
  "--mc-text-2xl": "1.953rem",
  "--mc-text-3xl": "2.441rem",
  "--mc-bar-height": "0px",
};

const WORDS = {
  en: {
    apps: "Apps",
    appsName: "More apps from michaelcaffrey.ai",
    more: "More from michaelcaffrey.ai",
    signIn: "Sign in",
    you: "Your michaelcaffrey.ai account, signed in as {email}",
    privacy: "Privacy",
    terms: "Terms",
    account: "Account",
    legal: "michaelcaffrey.ai",
    loading: "Loading…",
  },
  es: {
    apps: "Apps",
    appsName: "Más apps de michaelcaffrey.ai",
    more: "Más de michaelcaffrey.ai",
    signIn: "Entrar",
    you: "Tu cuenta de michaelcaffrey.ai, con la sesión iniciada como {email}",
    privacy: "Privacidad",
    terms: "Términos",
    account: "Cuenta",
    legal: "michaelcaffrey.ai",
    loading: "Cargando…",
  },
};

const inBrowser = typeof window !== "undefined" && typeof document !== "undefined" && typeof customElements !== "undefined";
const canPopover = inBrowser && typeof HTMLElement.prototype.togglePopover === "function";

// The shell's own type: the phone's or computer's, so nothing extra has to load.
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// ── Small helpers ──

function el(tag, props, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "text") node.textContent = value;
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  node.append(...kids.flat().filter((kid) => kid !== null && kid !== undefined && kid !== false));
  return node;
}

// One of the two drawings below (never anything else: it's put in as markup).
function drawing(markup) {
  const holder = el("span", { class: "glyph", "aria-hidden": "true" });
  holder.innerHTML = markup;
  return holder;
}
const ARROW =
  '<svg viewBox="0 0 16 16" width="14" height="14" focusable="false"><path d="M9.6 3.4 5 8l4.6 4.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GRID =
  '<svg viewBox="0 0 16 16" width="16" height="16" focusable="false"><g fill="currentColor"><rect x="1.5" y="1.5" width="5.2" height="5.2" rx="1.5"/><rect x="9.3" y="1.5" width="5.2" height="5.2" rx="1.5"/><rect x="1.5" y="9.3" width="5.2" height="5.2" rx="1.5"/><rect x="9.3" y="9.3" width="5.2" height="5.2" rx="1.5"/></g></svg>';

// "en" or "es": the tag's own lang, else the page's.
function langOf(node) {
  const raw =
    node.getAttribute("lang") ||
    node.parentElement?.closest("[lang]")?.getAttribute("lang") ||
    document.documentElement.getAttribute("lang") ||
    "en";
  return String(raw).toLowerCase().startsWith("es") ? "es" : "en";
}

// Which app this is: the app attribute, else the address (tripforge.michaelcaffrey.ai is TripForge).
function appOf(node) {
  const named = String(node.getAttribute("app") || "").toLowerCase();
  if (named) return named;
  const host = window.location.hostname.toLowerCase();
  return APPS.find((app) => new URL(app.url).hostname === host)?.id || "";
}
const otherApps = (here) => APPS.filter((app) => app.id !== here);

// An app's icon, from michaelcaffrey.ai. If it can't be fetched (offline), the first letter of its name instead.
function iconOf(app, size) {
  const img = el("img", {
    class: "icon",
    src: `${HUB_URL}/${app.icon}`,
    alt: "",
    width: size,
    height: size,
    loading: "lazy",
    decoding: "async",
  });
  img.addEventListener(
    "error",
    () => img.replaceWith(el("span", { class: "icon icon--letter", "aria-hidden": "true", text: app.name.replace(/^The /, "").charAt(0) })),
    { once: true },
  );
  return img;
}

// Keeps a link to the account page pointing back at the page as it is now (an app can change its address).
function aimAtAccount(link, options) {
  const aim = () => {
    link.href = accountPageUrl(options());
  };
  aim();
  for (const type of ["pointerenter", "focus", "click"]) link.addEventListener(type, aim);
}

// ── The account, as the account button shows it ──
// One watch for every account button on the page. It's only a read of the sign-in (a cookie), so looking every two
// seconds costs nothing worth counting, and it catches a sign-in or sign-out in this app, in another tab or in another
// app open beside it.
const showing = new Set();
let seenEmail = null;
let timer = 0;

function lookAgain() {
  const email = sharedAccountEmail();
  if (email === seenEmail) return;
  seenEmail = email;
  for (const node of showing) node.showAccount(email);
}
const lookIfSeen = () => {
  if (document.visibilityState !== "hidden") lookAgain();
};

function watchAccount(node) {
  if (showing.size === 0) {
    seenEmail = sharedAccountEmail();
    document.addEventListener("visibilitychange", lookIfSeen);
    window.addEventListener("focus", lookAgain);
    window.addEventListener("pageshow", lookAgain);
    window.addEventListener("storage", lookAgain);
    timer = window.setInterval(lookIfSeen, 2000);
  } else {
    lookAgain();
  }
  showing.add(node);
  return seenEmail;
}

function unwatchAccount(node) {
  showing.delete(node);
  if (showing.size > 0) return;
  document.removeEventListener("visibilitychange", lookIfSeen);
  window.removeEventListener("focus", lookAgain);
  window.removeEventListener("pageshow", lookAgain);
  window.removeEventListener("storage", lookAgain);
  window.clearInterval(timer);
}

// ── The page's language ──
// Lotero (and the account page) change <html lang> when someone picks a language. Every tag that goes by it redraws.
const speaking = new Set();
let languageWatch = null;

function followLanguage(node) {
  speaking.add(node);
  if (languageWatch) return;
  languageWatch = new MutationObserver(() => {
    for (const each of speaking) if (!each.hasAttribute("lang")) each.render();
  });
  languageWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
}

function stopFollowing(node) {
  speaking.delete(node);
  if (speaking.size === 0 && languageWatch) {
    languageWatch.disconnect();
    languageWatch = null;
  }
}

// ── How tall the strip is ──
// Kept in --mc-bar-height on the page, for the screens that have to fit the window.
const bars = new Map();

function tellBarHeight() {
  const tallest = Math.max(0, ...bars.values());
  if (tallest > 0) document.documentElement.style.setProperty("--mc-bar-height", `${tallest}px`);
  else document.documentElement.style.removeProperty("--mc-bar-height");
}

// ── The styles ──
// The strip and the footer start from nothing (all: initial), so an app's own type and colours can't change them.

const COMMON = `
  :host { box-sizing: border-box; }
  :host([hidden]) { display: none !important; }
  *, *::before, *::after { box-sizing: border-box; }
  .glyph { display: inline-flex; flex: none; }
  .glyph svg { display: block; }
  .icon { display: block; flex: none; border-radius: 24%; object-fit: contain; }
  .icon--letter {
    display: inline-flex; align-items: center; justify-content: center;
    background: #1c1c1c; color: #f7931a; font-weight: 700;
  }
  .hide-words {
    position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
`;

const BAR_CSS = `
  ${COMMON}
  :host { all: initial; display: block; position: relative; z-index: 3; }
  @media print { :host { display: none !important; } }
  @media (display-mode: standalone), (display-mode: fullscreen) { :host { display: none !important; } }
  .bar {
    display: flex; align-items: center; justify-content: space-between; gap: 4px;
    min-height: 44px;
    padding: env(safe-area-inset-top) max(4px, env(safe-area-inset-right)) 0 max(4px, env(safe-area-inset-left));
    background: #000; color: #f3efe8;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font: 500 14px/1 ${FONT};
    -webkit-font-smoothing: antialiased;
    -webkit-text-size-adjust: 100%;
  }
  a, button { -webkit-tap-highlight-color: transparent; }
  .home, .apps, .chip {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-width: 44px; min-height: 44px; margin: 0; padding: 0 10px;
    border: 0; border-radius: 10px; background: none;
    color: inherit; font: inherit; letter-spacing: 0; text-decoration: none; white-space: nowrap; cursor: pointer;
  }
  .home { color: #f7931a; font-weight: 600; letter-spacing: 0.01em; padding-left: 8px; }
  .end { display: flex; align-items: center; gap: 2px; }
  .chip { padding: 0 6px; }
  .pill {
    display: inline-flex; align-items: center; height: 30px; padding: 0 13px;
    border: 1px solid rgba(243, 239, 232, 0.34); border-radius: 999px;
  }
  .initial {
    display: inline-flex; align-items: center; justify-content: center;
    width: 30px; height: 30px; border: 1px solid transparent; border-radius: 50%;
    background: #f7931a; color: #000; font-size: 13px; font-weight: 700; line-height: 1;
  }
  .apps[aria-expanded="true"] { background: rgba(255, 255, 255, 0.12); }
  @media (hover: hover) and (pointer: fine) {
    .home:hover, .apps:hover { background: rgba(255, 255, 255, 0.08); }
    .chip:hover .pill { border-color: #f7931a; }
    .chip:hover .initial { box-shadow: 0 0 0 2px #000, 0 0 0 3.5px #f7931a; }
  }
  .home:focus-visible, .apps:focus-visible, .chip:focus-visible, .app:focus-visible {
    outline: 2px solid #f7931a; outline-offset: -2px;
  }
  @media (max-width: 359px) {
    .apps .apps__word {
      position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;
    }
    .home { padding-right: 6px; }
  }

  .panel {
    position: fixed; inset: auto; top: 52px; right: 8px; margin: 0;
    width: min(352px, calc(100vw - 16px)); max-height: calc(100vh - 60px);
    overflow: auto; overscroll-behavior: contain;
    padding: 6px; border: 1px solid rgba(255, 255, 255, 0.13); border-radius: 16px;
    background: #0c0c0c; color: #f3efe8;
    box-shadow: 0 22px 54px rgba(0, 0, 0, 0.5), 0 2px 8px rgba(0, 0, 0, 0.4);
    font: 400 14px/1.3 ${FONT};
    -webkit-font-smoothing: antialiased;
  }
  .panel--fallback { z-index: 2147483000; }
  .panel[hidden] { display: none; }
  .panel:popover-open { animation: mc-drop 140ms ease-out; }
  @keyframes mc-drop { from { opacity: 0; transform: translateY(-4px); } }
  @media (prefers-reduced-motion: reduce) { .panel:popover-open { animation: none; } }
  .panel__title { margin: 0; padding: 10px 10px 6px; color: #948b80; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
  .list { margin: 0; padding: 0; list-style: none; }
  .app {
    display: grid; grid-template-columns: 40px minmax(0, 1fr); grid-template-rows: auto auto; column-gap: 12px;
    align-items: center; min-height: 56px; padding: 8px 10px; border-radius: 10px;
    color: inherit; text-decoration: none;
  }
  .app .icon { grid-row: 1 / span 2; width: 40px; height: 40px; font-size: 17px; }
  .app__name { align-self: end; font-size: 15px; font-weight: 600; }
  .app__line {
    align-self: start; margin-top: 3px; overflow: hidden;
    color: #a69d91; font-size: 13px; white-space: nowrap; text-overflow: ellipsis;
  }
  @media (hover: hover) and (pointer: fine) { .app:hover { background: rgba(255, 255, 255, 0.07); } }
`;

const FOOTER_CSS = `
  ${COMMON}
  /* (positioned, so it's drawn over an app's fixed background, which comes earlier on the page) */
  :host { all: initial; display: block; position: relative; }
  :host([tone="inline"]) { color: inherit; }
  @media print { :host { display: none !important; } }
  .foot {
    padding: 32px max(16px, env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
    background: #000; color: #a69d91;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    font: 400 13px/1.5 ${FONT};
    text-align: center;
    -webkit-font-smoothing: antialiased;
    -webkit-text-size-adjust: 100%;
  }
  .inner { display: grid; justify-items: center; gap: 22px; max-width: 64rem; margin: 0 auto; }
  .note { max-width: 42rem; color: #cbc3b8; }
  .note[hidden] { display: none; }
  ::slotted(*) { margin: 0; }
  .label { margin: 0 0 4px; color: #948b80; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
  .others { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 0 2px; }
  .others a {
    display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 10px; border-radius: 10px;
    color: #f3efe8; font-size: 14px; font-weight: 500; text-decoration: none; white-space: nowrap;
  }
  .others .icon { width: 24px; height: 24px; font-size: 12px; }
  .links { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; }
  .links a {
    display: inline-flex; align-items: center; min-height: 44px; padding: 0 8px;
    color: #f3efe8; text-decoration: underline; text-decoration-color: rgba(243, 239, 232, 0.35);
    text-underline-offset: 4px;
  }
  .links .home { color: #f7931a; text-decoration-color: rgba(247, 147, 26, 0.5); }
  .dot { color: #5f5a53; }
  .dot[hidden] { display: none; }
  /* An app's own links (slot="links") are its elements, so its own styles for links would beat these, unless
     these are !important: then the ones in here win. That way they look like the rest of the row in every app. */
  .links ::slotted(a) {
    display: inline-flex !important; align-items: center !important; min-height: 44px !important;
    margin: 0 !important; padding: 0 8px !important; font: inherit !important; color: #f3efe8 !important;
    text-decoration: underline !important; text-decoration-color: rgba(243, 239, 232, 0.35) !important;
    text-underline-offset: 4px !important;
  }
  .links ::slotted(:not(a)) { margin: 0 !important; padding: 0 !important; font: inherit !important; color: #5f5a53 !important; }
  @media (hover: hover) and (pointer: fine) {
    .others a:hover { background: rgba(255, 255, 255, 0.07); }
    .links a:hover { text-decoration-color: currentColor; }
    .links ::slotted(a:hover) { text-decoration-color: currentColor !important; }
  }
  a:focus-visible { outline: 2px solid #f7931a; outline-offset: 2px; border-radius: 6px; }
  ::slotted(a:focus-visible) { outline: 2px solid #f7931a !important; outline-offset: 2px !important; border-radius: 6px !important; }

  /* tone="inline": no band, the colours around it */
  :host([tone="inline"]) .foot { padding: 24px 16px; background: none; color: inherit; border-top: 0; }
  :host([tone="inline"]) .note, :host([tone="inline"]) .label, :host([tone="inline"]) .dot { color: inherit; opacity: 0.72; }
  :host([tone="inline"]) .others a, :host([tone="inline"]) .links a { color: inherit; }
  :host([tone="inline"]) .links a { text-decoration-color: color-mix(in srgb, currentColor 40%, transparent); }
  :host([tone="inline"]) .links ::slotted(a) {
    color: inherit !important; text-decoration-color: color-mix(in srgb, currentColor 40%, transparent) !important;
  }
  :host([tone="inline"]) .links ::slotted(:not(a)) { color: inherit !important; opacity: 0.72 !important; }
  :host([tone="inline"]) .links .home { color: inherit; text-decoration-color: #f7931a; }
  :host([tone="inline"]) .icon--letter { background: color-mix(in srgb, currentColor 12%, transparent); color: inherit; }
  :host([tone="inline"]) a:focus-visible { outline-color: currentColor; }
  :host([tone="inline"]) ::slotted(a:focus-visible) { outline-color: currentColor !important; }
  @media (hover: hover) and (pointer: fine) {
    :host([tone="inline"]) .others a:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
  }
`;

const LOADING_CSS = `
  ${COMMON}
  :host { display: inline-flex; color: inherit; font: inherit; }
  :host([block]) { display: flex; justify-content: center; padding: 2.5em 1em; }
  .wrap { display: inline-flex; align-items: center; gap: 0.6em; }
  .dots { display: inline-flex; gap: 0.3em; }
  .dots i {
    display: block; width: 0.45em; height: 0.45em; border-radius: 50%;
    background: currentColor; opacity: 0.25; animation: mc-dot 1.2s ease-in-out infinite;
  }
  .dots i:nth-child(2) { animation-delay: 0.15s; }
  .dots i:nth-child(3) { animation-delay: 0.3s; }
  @keyframes mc-dot { 0%, 80%, 100% { opacity: 0.25; transform: scale(0.8); } 40% { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .dots i { animation: none; opacity: 0.6; } }
`;

const EMPTY_CSS = `
  ${COMMON}
  :host { display: block; color: inherit; font: inherit; }
  .empty { display: grid; justify-items: center; gap: 0.6em; padding: 2.5em 1.25em; text-align: center; }
  ::slotted([slot="icon"]) { font-size: 2em; line-height: 1; }
  .heading { font-size: var(--mc-text-lg, 1.25rem); font-weight: 600; line-height: 1.25; }
  .body { max-width: 34ch; font-size: var(--mc-text-sm, 0.875rem); line-height: 1.5; opacity: 0.78; }
  .body[hidden], .action[hidden] { display: none; }
  .action { margin-top: 0.5em; }
`;

// ── The tags ──

const Base = inBrowser ? HTMLElement : class {};

class ShellPart extends Base {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  connectedCallback() {
    followLanguage(this);
    this.render();
  }
  disconnectedCallback() {
    stopFollowing(this);
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  draw(styles, ...parts) {
    this.shadowRoot.replaceChildren(el("style", { text: styles }), ...parts);
  }
}

// <mc-bar>
class McBar extends ShellPart {
  static get observedAttributes() {
    return ["app", "lang"];
  }

  constructor() {
    super();
    this._email = null;
    this._follow = () => {
      if (this._button.getBoundingClientRect().bottom < 0) this.closeMenu();
      else this.placeMenu();
    };
    this._outside = (event) => {
      if (!event.composedPath().includes(this)) this.closeMenu();
    };
    this._escape = (event) => {
      if (event.key === "Escape") this.closeMenu(true);
    };
    // Leaving the menu with Tab closes it.
    this.addEventListener("focusout", (event) => {
      if (event.relatedTarget && event.relatedTarget !== this && !this.contains(event.relatedTarget)) this.closeMenu();
    });
  }

  connectedCallback() {
    this._email = watchAccount(this);
    super.connectedCallback();
    // How tall it is, now and whenever that changes (0 when an installed app hides it)
    const measure = () => {
      bars.set(this, Math.round(this.getBoundingClientRect().height));
      tellBarHeight();
    };
    measure();
    if (typeof ResizeObserver === "function") {
      this._sizer = new ResizeObserver(measure);
      this._sizer.observe(this);
    }
  }

  disconnectedCallback() {
    this.closeMenu();
    unwatchAccount(this);
    this._sizer?.disconnect();
    bars.delete(this);
    tellBarHeight();
    super.disconnectedCallback();
  }

  showAccount(email) {
    this._email = email;
    this.fillChip();
  }

  render() {
    this.closeMenu();
    const lang = langOf(this);
    const words = WORDS[lang];
    this._lang = lang;
    this._words = words;

    const home = el("a", { class: "home", href: HUB_URL, part: "home" }, drawing(ARROW), el("span", { text: "michaelcaffrey.ai" }));

    this._button = el(
      "button",
      { class: "apps", type: "button", "aria-expanded": "false", "aria-controls": "mc-apps", part: "apps" },
      drawing(GRID),
      el("span", { class: "apps__word", text: words.apps }),
    );

    this._panel = el(
      "div",
      { class: "panel", id: "mc-apps" },
      el("p", { class: "panel__title", "aria-hidden": "true", text: words.more }),
      el(
        "nav",
        { "aria-label": words.appsName },
        el(
          "ul",
          { class: "list" },
          otherApps(appOf(this)).map((app) =>
            el(
              "li",
              {},
              el(
                "a",
                { class: "app", href: app.url },
                iconOf(app, 40),
                el("span", { class: "app__name", text: app.name }),
                el("span", { class: "app__line", text: app.line[lang] }),
              ),
            ),
          ),
        ),
      ),
    );

    if (canPopover) {
      // In the page's top layer: over everything, whatever the app's layers are. A tap anywhere else, or Esc, closes it.
      this._panel.setAttribute("popover", "auto");
      this._button.popoverTargetElement = this._panel;
      this._panel.addEventListener("beforetoggle", (event) => {
        if (event.newState === "open") this.placeMenu();
      });
      this._panel.addEventListener("toggle", (event) => this.menuOpened(event.newState === "open"));
    } else {
      this._panel.hidden = true;
      this._panel.classList.add("panel--fallback");
      this._button.addEventListener("click", () => {
        if (this._panel.hidden) this.openMenu();
        else this.closeMenu(true);
      });
    }

    this._chip = el("a", { class: "chip", part: "account" });
    aimAtAccount(this._chip, () => ({ mode: this._email ? undefined : "signin", lang: this._lang }));

    this.draw(
      BAR_CSS,
      el("div", { class: "bar", part: "bar" }, home, el("div", { class: "end" }, this._button, this._panel, this._chip)),
    );
    this.fillChip();
  }

  fillChip() {
    const chip = this._chip;
    if (!chip) return;
    const email = this._email;
    chip.replaceChildren();
    if (email) {
      chip.className = "chip chip--in";
      chip.setAttribute("aria-label", this._words.you.replace("{email}", email));
      chip.setAttribute("title", email);
      chip.append(el("span", { class: "initial", "aria-hidden": "true", text: Array.from(email)[0].toUpperCase() }));
    } else {
      chip.className = "chip chip--out";
      chip.removeAttribute("aria-label");
      chip.removeAttribute("title");
      chip.append(el("span", { class: "pill", text: this._words.signIn }));
    }
    chip.href = accountPageUrl({ mode: email ? undefined : "signin", lang: this._lang });
  }

  // The menu opens under the Apps button, kept on the screen.
  placeMenu() {
    if (!this._button || !this._panel) return;
    const box = this._button.getBoundingClientRect();
    const across = document.documentElement.clientWidth || window.innerWidth || 360;
    const down = window.innerHeight || 640;
    const width = Math.min(352, across - 16);
    const right = Math.min(Math.max(8, across - box.right), Math.max(8, across - width - 8));
    const top = Math.round(Math.max(8, box.bottom + 6));
    Object.assign(this._panel.style, {
      top: `${top}px`,
      right: `${Math.round(right)}px`,
      width: `${Math.round(width)}px`,
      maxHeight: `${Math.round(Math.max(180, down - top - 8))}px`,
    });
  }

  menuOpened(open) {
    this._button.setAttribute("aria-expanded", String(open));
    if (open) {
      window.addEventListener("scroll", this._follow, { capture: true, passive: true });
      window.addEventListener("resize", this._follow);
    } else {
      window.removeEventListener("scroll", this._follow, { capture: true });
      window.removeEventListener("resize", this._follow);
    }
  }

  // (Only where the browser has no popovers.) While it's open, the strip goes over the app's own layers (a map's, say).
  openMenu() {
    this.placeMenu();
    this._panel.hidden = false;
    this.style.zIndex = "2147483000";
    this.menuOpened(true);
    document.addEventListener("pointerdown", this._outside, true);
    document.addEventListener("keydown", this._escape, true);
  }

  closeMenu(refocus = false) {
    const panel = this._panel;
    if (!panel) return;
    if (canPopover) {
      try {
        if (panel.matches(":popover-open")) panel.hidePopover();
      } catch {
        /* not open */
      }
      if (refocus) this._button.focus();
      return;
    }
    if (panel.hidden) return;
    panel.hidden = true;
    this.style.zIndex = "";
    this.menuOpened(false);
    document.removeEventListener("pointerdown", this._outside, true);
    document.removeEventListener("keydown", this._escape, true);
    if (refocus) this._button.focus();
  }
}

// <mc-footer>
class McFooter extends ShellPart {
  static get observedAttributes() {
    return ["app", "lang"];
  }

  render() {
    const lang = langOf(this);
    const words = WORDS[lang];
    const legal = legalLinks(lang);
    const dot = () => el("span", { class: "dot", "aria-hidden": "true", text: "·" });

    const noteSlot = el("slot");
    const note = el("div", { class: "note", part: "note" }, noteSlot);
    const showNote = () => {
      note.hidden = !noteSlot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
    };
    noteSlot.addEventListener("slotchange", showNote);

    const moreSlot = el("slot", { name: "links" });
    const moreDot = dot();
    const showMore = () => {
      moreDot.hidden = moreSlot.assignedElements({ flatten: true }).length === 0;
    };
    moreSlot.addEventListener("slotchange", showMore);

    const account = el("a", { text: words.account });
    aimAtAccount(account, () => ({ lang }));

    this.draw(
      FOOTER_CSS,
      el(
        "footer",
        { class: "foot", part: "footer" },
        el(
          "div",
          { class: "inner" },
          note,
          el(
            "nav",
            { "aria-label": words.appsName },
            el("p", { class: "label", "aria-hidden": "true", text: words.more }),
            el(
              "ul",
              { class: "others" },
              otherApps(appOf(this)).map((app) =>
                el("li", {}, el("a", { href: app.url }, iconOf(app, 24), el("span", { text: app.name }))),
              ),
            ),
          ),
          el(
            "nav",
            { class: "links", "aria-label": words.legal },
            el("a", { href: legal.privacy, target: "_blank", rel: "noopener", text: words.privacy }),
            dot(),
            el("a", { href: legal.terms, target: "_blank", rel: "noopener", text: words.terms }),
            dot(),
            account,
            moreDot,
            moreSlot,
            dot(),
            el("a", { class: "home", href: HUB_URL, text: "michaelcaffrey.ai" }),
          ),
        ),
      ),
    );
    showNote();
    showMore();
  }
}

// <mc-loading>
class McLoading extends ShellPart {
  static get observedAttributes() {
    return ["label", "lang", "quiet"];
  }

  render() {
    const label = this.getAttribute("label") || WORDS[langOf(this)].loading;
    const quiet = this.hasAttribute("quiet") && this.getAttribute("quiet") !== "false";
    this.draw(
      LOADING_CSS,
      el(
        "span",
        { class: "wrap", role: "status" },
        el("span", { class: "dots", "aria-hidden": "true" }, el("i"), el("i"), el("i")),
        el("span", { class: quiet ? "hide-words" : "label", text: label }),
      ),
    );
  }
}

// <mc-empty>
class McEmpty extends ShellPart {
  static get observedAttributes() {
    return ["heading", "level"];
  }

  render() {
    const level = Math.min(6, Math.max(1, Number(this.getAttribute("level")) || 2));
    const bodySlot = el("slot");
    const body = el("div", { class: "body" }, bodySlot);
    const actionSlot = el("slot", { name: "action" });
    const action = el("div", { class: "action" }, actionSlot);
    const fit = () => {
      body.hidden = !bodySlot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || n.textContent.trim());
      action.hidden = actionSlot.assignedElements({ flatten: true }).length === 0;
    };
    bodySlot.addEventListener("slotchange", fit);
    actionSlot.addEventListener("slotchange", fit);
    this.draw(
      EMPTY_CSS,
      el(
        "div",
        { class: "empty", part: "empty" },
        el("slot", { name: "icon" }),
        el("div", { class: "heading", role: "heading", "aria-level": level, text: this.getAttribute("heading") || "" }),
        body,
        action,
      ),
    );
    fit();
  }
}

// ── Put it on the page ──

if (inBrowser) {
  if (!document.getElementById("mc-tokens")) {
    const tokens = el("style", { id: "mc-tokens" });
    tokens.textContent =
      `:root{${Object.entries(TOKENS)
        .map(([name, value]) => `${name}:${value}`)
        .join(";")}}` +
      // A full-screen scene is on the page (see the top)
      ":root:has([data-mc-scene]) :is(mc-bar,mc-footer){display:none!important}";
    document.head.prepend(tokens); // first, so an app's own CSS can still set them
  }
  const tags = { "mc-bar": McBar, "mc-footer": McFooter, "mc-loading": McLoading, "mc-empty": McEmpty };
  for (const [name, part] of Object.entries(tags)) if (!customElements.get(name)) customElements.define(name, part);
}
