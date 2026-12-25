// The michaelcaffrey.ai footer: the same footer at the end of every app at *.michaelcaffrey.ai, in that app's colours.
//
// This file is the same in every app: michaelcaffrey.ai, Lotero, DOMVS, Little Steps, ShelfLife, TripForge, HomeSked,
// The 21M Hotel and DollarDecay. It sits beside mcAccount.js and mcReport.js, its only imports, so it works in any of them, with React
// or without. To change it, change it in one, then copy it to all the others, with mcReport.js (the Feedback form,
// which the footer opens). SHARED-SHELL.md, in michaelcaffrey.ai, says where each copy is and where each app puts the
// tags.
//
// Importing it once adds these tags:
//
//   <mc-footer app="tripforge"></mc-footer>
//     The footer at the very end: the other apps, then Privacy · Terms · Feedback · Account · michaelcaffrey.ai.
//     Feedback opens the Feedback form (mcReport.js), for telling us about a problem or an idea. Whatever is put
//     inside it (a disclaimer, say) shows above them. An element with slot="links" goes in the row of links (for two,
//     put <span slot="links">·</span> between them: it's drawn like the row's other dots).
//     In the apps with accounts, it also asks people to agree when the Terms of Use change (termsNotice in mcAccount.js).
//   <mc-loading label="Loading your trips"></mc-loading>
//     The same loading sign in every app: three dots and what's loading, said to screen readers too. With `quiet`
//     only screen readers hear the words; with `block` it's centred, with room around it.
//   <mc-empty heading="No trips yet">What to do about it.<button slot="action">Plan a trip</button></mc-empty>
//     The same "nothing here yet" in every app: a heading, a line and what to do. `level` is the heading's level (2).
//
//   app   This app: lotero, domvs, littlesteps, shelflife, tripforge, homesked, vino (CellarLife), 21mhotel or
//         dollardecay. It's left out of the footer's list of apps. Without it, it's worked out from the address.
//   lang  "en" or "es". Without it, the page's language (<html lang>), and it follows when that changes.
//
// The footer is in the app's colours. By itself it takes the colours and type around it: nothing behind it, the text's
// colour, and the same colour fainter for the small print. An app gives it its own colours with any of these, set on
// mc-footer (in the app's CSS, or on the tag):
//   --mc-footer-background  behind it (nothing: the page shows through)
//   --mc-footer-text        the apps' names and the links (the text's colour around it)
//   --mc-footer-muted       "More from michaelcaffrey.ai", the dots and the note (the text's colour, fainter)
//   --mc-footer-accent      michaelcaffrey.ai, and the ring around a link reached with the keyboard (the text's colour)
//   --mc-footer-line        the line along its top (the text's colour, very faint)
//   --mc-footer-font        its type (the type around it)
//
// A screen that fills the whole window (a game, a 3D room, a workspace) gets data-mc-scene on its outermost element.
// While it's on the page, the footer steps aside.
//
// The design tokens are CSS variables on the page (:root), for the apps' own CSS: --mc-tap (the smallest size for
// anything to tap), --mc-focus-width, --mc-focus-offset and --mc-focus-color (the keyboard focus ring), --mc-text-xs to
// --mc-text-3xl (one type scale), and the two colours, --mc-orange and --mc-black.

import { HUB_URL, accountPageUrl, legalLinks, termsNotice, agreeToTerms, termsLater } from "./mcAccount.js";
import { openFeedback } from "./mcReport.js";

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
  // CellarLife's id is "vino", its working title: its own pages pass that as `app`.
  {
    id: "vino",
    name: "CellarLife",
    url: "https://cellarlife.michaelcaffrey.ai/",
    icon: "cellarlife.webp",
    line: { en: "Your wine, in a cellar of your own", es: "Tu vino, en una bodega propia" },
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
};

const WORDS = {
  en: {
    appsName: "More apps from michaelcaffrey.ai",
    more: "More from michaelcaffrey.ai",
    privacy: "Privacy",
    terms: "Terms",
    feedback: "Feedback",
    account: "Account",
    legal: "michaelcaffrey.ai",
    loading: "Loading…",
    termsTitle: "Our Terms of Use have changed",
    termsWhat: "The main changes: how Plus renews, limits on what we’re responsible for, and disputes, which go to a New Jersey court with no class actions and no jury. After you agree, you have 30 days to opt out of those last two.",
    termsRead: "Read them",
    termsLater: "Not now",
    termsAgree: "I agree",
    termsFailed: "That didn’t save. Reload the page and try again.",
  },
  es: {
    appsName: "Más apps de michaelcaffrey.ai",
    more: "Más de michaelcaffrey.ai",
    privacy: "Privacidad",
    terms: "Términos",
    feedback: "Comentarios",
    account: "Cuenta",
    legal: "michaelcaffrey.ai",
    loading: "Cargando…",
    termsTitle: "Nuestros Términos de uso cambiaron",
    termsWhat: "Los cambios principales: cómo se renueva Plus, los límites de lo que nos corresponde, y las disputas, que van a un tribunal de Nueva Jersey sin demandas colectivas y sin jurado. Después de aceptar, tienes 30 días para excluirte de esas dos últimas.",
    termsRead: "Léelos",
    termsLater: "Ahora no",
    termsAgree: "Acepto",
    termsFailed: "No se guardó. Recarga la página e inténtalo de nuevo.",
  },
};

const inBrowser = typeof window !== "undefined" && typeof document !== "undefined" && typeof customElements !== "undefined";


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

// ── The styles ──
// The footer starts from nothing (all: initial), so an app's own CSS can't change it by accident. It takes only the
// colours and type it's given (see the top).

const COMMON = `
  :host { box-sizing: border-box; }
  :host([hidden]) { display: none !important; }
  *, *::before, *::after { box-sizing: border-box; }
  .icon { display: block; flex: none; border-radius: 24%; object-fit: contain; }
  .icon--letter {
    display: inline-flex; align-items: center; justify-content: center;
    background: color-mix(in srgb, currentColor 12%, transparent); color: inherit; font-weight: 700;
  }
  .hide-words {
    position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
`;

// The footer's colours: the app's (see the top), else the ones around it
const MUTED = "var(--mc-footer-muted, color-mix(in srgb, currentColor 68%, transparent))";
const ACCENT = "var(--mc-footer-accent, currentColor)";

const FOOTER_CSS = `
  ${COMMON}
  /* Positioned, so it's drawn over an app's fixed background, which comes earlier on the page. The colour and type are
     the app's; where it gives none, var() comes to nothing, and that leaves the ones around it, as "inherit" would. */
  :host {
    all: initial; display: block; position: relative;
    color: var(--mc-footer-text); font-family: var(--mc-footer-font);
  }
  @media print { :host { display: none !important; } }
  .foot {
    padding: 32px max(16px, env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
    background: var(--mc-footer-background, none);
    border-top: 1px solid var(--mc-footer-line, color-mix(in srgb, currentColor 14%, transparent));
    font-size: 13px; font-weight: 400; line-height: 1.5;
    text-align: center;
    -webkit-font-smoothing: antialiased;
    -webkit-text-size-adjust: 100%;
  }
  .inner { display: grid; justify-items: center; gap: 22px; max-width: 64rem; margin: 0 auto; }
  .note, .label, .dot { color: ${MUTED}; }
  .note { max-width: 42rem; }
  .note[hidden] { display: none; }
  ::slotted(*) { margin: 0; }
  .label { margin: 0 0 4px; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
  .others { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 0 2px; }
  .others a {
    display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 10px; border-radius: 10px;
    color: inherit; font-size: 14px; font-weight: 500; text-decoration: none; white-space: nowrap;
  }
  .others .icon { width: 24px; height: 24px; font-size: 12px; }
  .links { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; }
  .links a, .links .feedback {
    display: inline-flex; align-items: center; min-height: 44px; padding: 0 8px;
    color: inherit; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
    text-underline-offset: 4px;
  }
  /* Feedback opens a form, so it's a button, drawn like the links beside it */
  .links .feedback { margin: 0; border: 0; background: none; font: inherit; cursor: pointer; }
  .links .home { color: ${ACCENT}; text-decoration-color: color-mix(in srgb, ${ACCENT} 55%, transparent); }
  .dot[hidden] { display: none; }
  /* An app's own links (slot="links") are its elements, so its own styles for links would beat these, unless
     these are !important: then the ones in here win. That way they look like the rest of the row in every app. */
  .links ::slotted(a) {
    display: inline-flex !important; align-items: center !important; min-height: 44px !important;
    margin: 0 !important; padding: 0 8px !important; font: inherit !important; color: inherit !important;
    text-decoration: underline !important; text-decoration-color: color-mix(in srgb, currentColor 35%, transparent) !important;
    text-underline-offset: 4px !important;
  }
  .links ::slotted(:not(a)) { margin: 0 !important; padding: 0 !important; font: inherit !important; color: ${MUTED} !important; }
  @media (hover: hover) and (pointer: fine) {
    .others a:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
    .links a:hover, .links .feedback:hover { text-decoration-color: currentColor; }
    .links ::slotted(a:hover) { text-decoration-color: currentColor !important; }
  }
  a:focus-visible, .feedback:focus-visible { outline: 2px solid ${ACCENT}; outline-offset: 2px; border-radius: 6px; }
  ::slotted(a:focus-visible) { outline: 2px solid ${ACCENT} !important; outline-offset: 2px !important; border-radius: 6px !important; }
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

// ── "Our Terms of Use have changed" ──
// A card near the bottom of the window, over the app but not stopping it, that asks people whose account is older than
// the terms to agree. "Not now" puts it off for a week. It waits while a full-screen scene or a pop-up is up. Three apps
// only look at whether someone's signed in and send nothing about them anywhere (the Privacy Policy says so): not there.

const ONLY_LOOK = ["dollardecay", "21mhotel", "domvs"];
const NOTICE_CSS = `
  :host { all: initial; }
  section {
    position: fixed; z-index: 2147483000; left: 50%; bottom: calc(84px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%);
    width: min(34rem, calc(100vw - 24px)); max-height: calc(100dvh - 108px); overflow: auto; padding: 14px 16px 10px; border-radius: 14px;
    box-sizing: border-box; background: #1d1d1f; color: #f2f2f2; border: 1px solid #6b6b70; box-shadow: 0 10px 36px rgba(0, 0, 0, 0.4);
    font: 400 15px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  h2 { margin: 0 0 4px; font-size: 16px; font-weight: 650; }
  p { margin: 0 0 8px; }
  .error { color: #ff9b8f; font-weight: 600; }
  .error:empty { display: none; }
  div { display: flex; flex-wrap: wrap; gap: 4px; justify-content: flex-end; align-items: center; }
  a, button {
    display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 999px; font: inherit;
    font-weight: 600; color: #f2f2f2; background: none; border: 0; cursor: pointer;
  }
  .agree { background: #f7931a; color: #000; padding: 0 18px; }
  a:focus-visible, button:focus-visible { outline: 3px solid #fff; outline-offset: -2px; }
  .agree:focus-visible { outline-offset: 2px; }
`;
let asking = false;

// (michaelcaffrey.ai's own account page has no <mc-footer>, so it calls this itself.)
export function askAboutTerms(lang, tries = 0) {
  if (asking && tries === 0) return;
  asking = termsNotice();
  if (!asking) return;
  if (document.querySelector("[data-mc-scene], dialog[open], [role=dialog], [aria-modal=true], [data-mc-feedback], [data-mc-plus], [data-mc-age]")) {
    if (tries < 120) setTimeout(() => askAboutTerms(lang, tries + 1), 5000);
    else asking = false;
    return;
  }
  const words = WORDS[lang];
  const host = el("div", { "data-mc-terms": "" });
  const done = () => { host.remove(); asking = false; };
  const error = el("p", { class: "error", role: "alert" });
  const later = el("button", { type: "button", text: words.termsLater });
  const agree = el("button", { type: "button", class: "agree", text: words.termsAgree });
  later.addEventListener("click", () => { termsLater(); done(); });
  agree.addEventListener("click", async () => {
    agree.disabled = true;
    error.textContent = "";
    if (await agreeToTerms()) return done();
    agree.disabled = false;
    error.textContent = words.termsFailed;
  });
  host.attachShadow({ mode: "open" }).append(
    el("style", { text: NOTICE_CSS }),
    el("section", { "aria-labelledby": "title", lang },
      el("h2", { id: "title", text: words.termsTitle }),
      el("p", { text: words.termsWhat }),
      error,
      el("div", {}, el("a", { href: legalLinks(lang).terms, target: "_blank", rel: "noopener", text: words.termsRead }), later, agree)),
  );
  document.body.append(host);
}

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

    const here = appOf(this);
    const feedback = el("button", { type: "button", class: "feedback", text: words.feedback });
    feedback.addEventListener("click", () =>
      openFeedback({ app: here, name: APPS.find((app) => app.id === here)?.name, lang }),
    );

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
              otherApps(here).map((app) =>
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
            feedback,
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
    if (!ONLY_LOOK.includes(here)) setTimeout(() => this.isConnected && askAboutTerms(langOf(this)), 4000); // (once it's settled)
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
      ":root:has([data-mc-scene]) mc-footer{display:none!important}";
    document.head.prepend(tokens); // first, so an app's own CSS can still set them
  }
  const tags = { "mc-footer": McFooter, "mc-loading": McLoading, "mc-empty": McEmpty };
  for (const [name, part] of Object.entries(tags)) if (!customElements.get(name)) customElements.define(name, part);
}
