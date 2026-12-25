// The Feedback form: the same form in every michaelcaffrey.ai app, for telling us about a problem or an idea.
//
// This file is the same in every app: michaelcaffrey.ai, Lotero, DOMVS, Little Steps, ShelfLife, TripForge, HomeSked,
// The 21M Hotel and DollarDecay. It sits beside mcShell.js, whose footer opens it (Privacy · Terms · Feedback ·
// Account), and mcAccount.js, its only import. To change it, change it in one, then copy it to all the others.
// SHARED-SHELL.md, in michaelcaffrey.ai, says where each copy is.
//
//   openFeedback({ app, name, lang })
//     Opens the form. `app` is this app's id, as the mc-feedback function knows it: michaelcaffrey, lotero, domvs,
//     littlesteps, shelflife, tripforge, homesked, 21mhotel or dollardecay. `name` is what to call the app ("Lotero").
//     `lang` is "en" or "es" (the page's language if left out).
//
// What's sent goes to the mc-feedback function in Supabase (Edge Functions → mc-feedback, in the shared project). It
// saves the report in mc_feedback and emails it through Resend (RESEND_API_KEY, REPORTS_TO); Bug Triage sorts it from
// there. With the message go the
// page (its address without ?query or #hash, which can hold invite codes), the language, the browser, the screen, the
// build, and the app's last few errors, caught from the moment this file loads. A sign-in, if there is one, goes too,
// so the report is linked to the account and a reply can go to its email. The Privacy Policy says all of this
// ("Feedback"): change it there too if what's sent changes.
//
// If someone in this browser gave an age under 13 while making an account in the last day (mcAge.js), the form doesn't
// offer a reply, so it takes no email address from them (COPPA).
//
// From this computer (an http:// address, such as localhost or lvh.me) a report is a test: it's saved, but not emailed.

import { legalLinks, readStoredSession } from "./mcAccount.js";

const ENDPOINT = "https://mfgxoyxsscpcpahvtdsa.supabase.co/functions/v1/mc-feedback";
const MAX_MESSAGE = 4000;

const WORDS = {
  en: {
    title: "Send feedback",
    intro: (name) => `Tell us what’s wrong, or what would make ${name} better.`,
    kind: "What is it?",
    bug: "Something’s wrong",
    idea: "An idea",
    bugLabel: "What happened?",
    bugHint: "What you did, what you expected, and what happened instead.",
    ideaLabel: "What’s your idea?",
    ideaHint: "",
    reply: "I’d like a reply",
    replyAt: (email) => `I’d like a reply at ${email}`,
    email: "Your email",
    small: "To help fix problems, we also send the page you’re on, your browser and screen, and the app’s recent errors.",
    privacy: "Privacy Policy",
    cancel: "Cancel",
    send: "Send",
    sending: "Sending…",
    close: "Close",
    thanks: "Thank you. We got it.",
    thanksReply: "We’ll reply by email.",
    ref: (ref) => `Its reference is ${ref}.`,
    errMessage: "Write a few words first.",
    errLong: `That’s too long. Keep it under ${MAX_MESSAGE} characters.`,
    errEmail: "Enter your email address so we can reply, or untick the box.",
    errSlow: "That’s a lot of reports in a short time. Try again later.",
    errFailed: "Couldn’t send it. Check your connection and try again.",
  },
  es: {
    title: "Enviar comentarios",
    intro: (name) => `Cuéntanos qué falla, o qué haría mejor ${name}.`,
    kind: "¿Qué es?",
    bug: "Algo falla",
    idea: "Una idea",
    bugLabel: "¿Qué pasó?",
    bugHint: "Qué hiciste, qué esperabas y qué pasó en cambio.",
    ideaLabel: "¿Cuál es tu idea?",
    ideaHint: "",
    reply: "Quiero una respuesta",
    replyAt: (email) => `Quiero una respuesta en ${email}`,
    email: "Tu correo electrónico",
    small: "Para ayudar a corregir problemas, también enviamos la página en la que estás, tu navegador y pantalla, y los errores recientes de la app.",
    privacy: "Política de privacidad",
    cancel: "Cancelar",
    send: "Enviar",
    sending: "Enviando…",
    close: "Cerrar",
    thanks: "Gracias. Lo recibimos.",
    thanksReply: "Te responderemos por correo.",
    ref: (ref) => `Su referencia es ${ref}.`,
    errMessage: "Escribe unas palabras primero.",
    errLong: `Es demasiado largo. Que no pase de ${MAX_MESSAGE} caracteres.`,
    errEmail: "Escribe tu correo para que podamos responderte, o desmarca la casilla.",
    errSlow: "Son muchos informes en poco tiempo. Inténtalo más tarde.",
    errFailed: "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.",
  },
};

const inBrowser = typeof window !== "undefined" && typeof document !== "undefined";

// ── The app's last few errors, from the moment this file loads ──
// Only the page's own errors: a picture that fails to load doesn't count (those don't reach window).

const recentErrors = [];
function remember(message, source) {
  recentErrors.push({
    message: String(message || "Error").slice(0, 300),
    source: source ? String(source).slice(0, 200) : undefined,
    at: new Date().toISOString(),
  });
  if (recentErrors.length > 10) recentErrors.shift();
}
if (inBrowser) {
  window.addEventListener("error", (event) => {
    remember(event.message || event.error?.message, event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : "");
  });
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    remember(reason instanceof Error ? `${reason.name}: ${reason.message}` : `Unhandled: ${String(reason)}`, "promise");
  });
}

// ── What goes with a report ──

// This build: the name of the page's main script, which changes with every build (index-AbC123.js).
function buildOf() {
  const script = [...document.querySelectorAll("script[src]")].find((s) => /\/assets\//.test(s.src));
  return script ? script.src.split("/").pop() : "";
}

function contextOf() {
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
  return {
    ua: navigator.userAgent,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    dpr: window.devicePixelRatio || 1,
    standalone: standalone || undefined,
    online: navigator.onLine,
    build: buildOf(),
    errors: recentErrors.slice(),
  };
}

// The sign-in on this device, if any: its token, and the account's email (never a guest's).
function signInOf() {
  try {
    const session = readStoredSession();
    if (!session?.access_token) return null;
    const user = session.user || {};
    return { token: session.access_token, email: user.is_anonymous ? null : user.email || null };
  } catch {
    return null;
  }
}

// Whether this browser's age question was answered with under 13 in the last day, in any app. mcAge.js leaves a time
// under this name, in a cookie and in storage. It's read here because the apps without accounts have no mcAge.js.
const AGE_BLOCK = "mc-age-block";
function ageBlocked() {
  let until = 0;
  try {
    until = Number(window.localStorage.getItem(AGE_BLOCK)) || 0;
  } catch {
    // storage is off: the cookie still says
  }
  const cookie = document.cookie.split(";").find((part) => part.trim().startsWith(`${AGE_BLOCK}=`));
  return Math.max(until, Number(cookie?.split("=")[1]) || 0) > Date.now();
}

const langOf = (lang) =>
  String(lang || document.documentElement.getAttribute("lang") || "en").toLowerCase().startsWith("es") ? "es" : "en";

// ── The form ──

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

// Its own styles, in its own shadow root, so an app's CSS can't reach it. The same look in every app: a card in the
// page's light or dark, with michaelcaffrey.ai orange for the button and the focus ring.
const CSS = `
  :host { all: initial; }
  *, *::before, *::after { box-sizing: border-box; }
  dialog {
    width: min(30rem, calc(100vw - 24px)); max-height: calc(100dvh - 24px); overflow: auto;
    margin: auto; padding: 0; border: 0; border-radius: 16px;
    background: #fff; color: #1b1b1b; box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
    font: 400 16px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased; -webkit-text-size-adjust: 100%;
  }
  dialog::backdrop { background: rgba(0, 0, 0, 0.55); }
  @media (prefers-color-scheme: dark) {
    dialog { background: #1d1d1f; color: #f2f2f2; }
  }
  form, .done { display: grid; gap: 16px; padding: 22px 20px 20px; }
  h2 { margin: 0; font-size: 20px; font-weight: 650; line-height: 1.25; }
  p { margin: 0; }
  .intro, .hint, .small { color: color-mix(in srgb, currentColor 72%, transparent); }
  .hint, .small { font-size: 13px; }
  fieldset { margin: 0; padding: 0; border: 0; display: grid; gap: 8px; }
  legend, label.field { padding: 0; font-size: 14px; font-weight: 600; }
  .kinds { display: flex; flex-wrap: wrap; gap: 8px; }
  .kind { position: relative; }
  .kind input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .kind span {
    display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px;
    border: 1px solid color-mix(in srgb, currentColor 28%, transparent); font-size: 15px; cursor: pointer;
  }
  .kind input:checked + span { border-color: #f7931a; background: color-mix(in srgb, #f7931a 18%, transparent); font-weight: 600; }
  .kind input:focus-visible + span { outline: 2px solid #f7931a; outline-offset: 2px; }
  .stack { display: grid; gap: 6px; }
  textarea, input[type="email"] {
    width: 100%; padding: 10px 12px; border-radius: 10px; font: inherit; color: inherit; background: transparent;
    border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  }
  textarea { min-height: 128px; resize: vertical; }
  textarea:focus-visible, input[type="email"]:focus-visible { outline: 2px solid #f7931a; outline-offset: 1px; border-color: transparent; }
  .check { display: flex; align-items: center; gap: 10px; min-height: 44px; font-size: 15px; cursor: pointer; }
  .check input { width: 20px; height: 20px; margin: 0; accent-color: #f7931a; flex: none; }
  .trap { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
  .error { color: #c2410c; font-size: 14px; font-weight: 600; }
  @media (prefers-color-scheme: dark) { .error { color: #fb923c; } }
  .error:empty { display: none; }
  .small a { color: inherit; text-underline-offset: 3px; }
  .buttons { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; }
  button {
    min-height: 44px; padding: 0 18px; border-radius: 999px; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer;
    border: 1px solid color-mix(in srgb, currentColor 28%, transparent); background: transparent; color: inherit;
  }
  button.primary { background: #f7931a; border-color: #f7931a; color: #000; }
  button:disabled { opacity: 0.6; cursor: default; }
  button:focus-visible, .small a:focus-visible { outline: 2px solid #f7931a; outline-offset: 2px; }
  [hidden] { display: none !important; }
`;

let current = null; // the form that's open, if one is

export function openFeedback({ app, name, lang } = {}) {
  if (!inBrowser) return;
  if (current) current.remove();

  const words = WORDS[langOf(lang)];
  const appName = name || "michaelcaffrey.ai";
  const signIn = signInOf();
  const noReply = ageBlocked(); // no reply offered, so no email asked for

  const host = el("div", { "data-mc-feedback": "" });
  const root = host.attachShadow({ mode: "open" });

  const bug = el("input", { type: "radio", name: "kind", value: "bug", checked: true });
  const idea = el("input", { type: "radio", name: "kind", value: "idea" });
  const kinds = el(
    "fieldset",
    {},
    el("legend", { text: words.kind }),
    el(
      "div",
      { class: "kinds" },
      el("label", { class: "kind" }, bug, el("span", { text: words.bug })),
      el("label", { class: "kind" }, idea, el("span", { text: words.idea })),
    ),
  );

  const messageLabel = el("label", { class: "field", for: "mc-feedback-message" });
  const hint = el("p", { class: "hint", id: "mc-feedback-hint" });
  const message = el("textarea", {
    id: "mc-feedback-message",
    name: "message",
    maxlength: MAX_MESSAGE,
    required: true,
    "aria-describedby": "mc-feedback-hint",
  });
  const showKind = () => {
    const isBug = bug.checked;
    messageLabel.textContent = isBug ? words.bugLabel : words.ideaLabel;
    hint.textContent = isBug ? words.bugHint : words.ideaHint;
    hint.hidden = !hint.textContent;
  };
  bug.addEventListener("change", showKind);
  idea.addEventListener("change", showKind);
  showKind();

  // A reply goes to the account's email; without one (or if the server can't tell whose sign-in it is), to one typed in.
  let typedEmail = !signIn?.email;
  const wantsReply = el("input", { type: "checkbox", name: "reply" });
  const email = el("input", { type: "email", id: "mc-feedback-email", name: "email", autocomplete: "email", maxlength: 254 });
  const emailBox = el("div", { class: "stack", hidden: true }, el("label", { class: "field", for: "mc-feedback-email", text: words.email }), email);
  wantsReply.addEventListener("change", () => {
    emailBox.hidden = !wantsReply.checked || !typedEmail;
    if (!emailBox.hidden) email.focus();
  });

  // A box people can't see. Only a bot fills it in, and then nothing is saved.
  const trap = el("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off" });

  const error = el("p", { class: "error", role: "alert" });
  const send = el("button", { type: "submit", class: "primary", text: words.send });
  const cancel = el("button", { type: "button", text: words.cancel });

  const form = el(
    "form",
    { novalidate: true },
    el("h2", { id: "mc-feedback-title", text: words.title }),
    el("p", { class: "intro", text: words.intro(appName) }),
    kinds,
    el("div", { class: "stack" }, messageLabel, hint, message),
    !noReply && el("label", { class: "check" }, wantsReply, el("span", { text: signIn?.email ? words.replyAt(signIn.email) : words.reply })),
    !noReply && emailBox,
    el("div", { class: "trap", "aria-hidden": "true" }, trap),
    error,
    el(
      "p",
      { class: "small" },
      `${words.small} `,
      el("a", { href: legalLinks(langOf(lang)).privacy, target: "_blank", rel: "noopener", text: words.privacy }),
    ),
    el("div", { class: "buttons" }, cancel, send),
  );

  const thanks = el("p", { text: words.thanks });
  const refLine = el("p", { class: "intro" });
  const closeButton = el("button", { type: "button", class: "primary", text: words.close });
  const done = el(
    "div",
    { class: "done", hidden: true, role: "status" },
    el("h2", { text: words.title }),
    thanks,
    refLine,
    el("div", { class: "buttons" }, closeButton),
  );

  const dialog = el("dialog", { "aria-labelledby": "mc-feedback-title" }, form, done);
  root.append(el("style", { text: CSS }), dialog);
  document.body.append(host);
  current = host;

  const close = () => dialog.close();
  dialog.addEventListener("close", () => {
    host.remove();
    if (current === host) current = null;
  });
  // A tap on the dimmed page around the card closes it, unless something's been typed.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && !message.value.trim()) close();
  });
  cancel.addEventListener("click", close);
  // An old error goes once they change what it was about
  for (const field of [message, email, wantsReply]) field.addEventListener("input", () => (error.textContent = ""));
  closeButton.addEventListener("click", close);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    const text = message.value.trim();
    if (text.length < 3) {
      error.textContent = words.errMessage;
      message.focus();
      return;
    }
    if (text.length > MAX_MESSAGE) {
      error.textContent = words.errLong;
      message.focus();
      return;
    }
    const replyEmail = typedEmail ? email.value.trim() : signIn.email;
    if (wantsReply.checked && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(replyEmail)) {
      error.textContent = words.errEmail;
      email.focus();
      return;
    }

    send.disabled = true;
    send.textContent = words.sending;
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(signIn?.token ? { Authorization: `Bearer ${signIn.token}` } : {}) },
        body: JSON.stringify({
          app,
          kind: bug.checked ? "bug" : "idea",
          message: text,
          page: window.location.origin + window.location.pathname,
          lang: document.documentElement.getAttribute("lang") || navigator.language || "",
          wantsReply: wantsReply.checked,
          email: wantsReply.checked ? replyEmail : undefined,
          website: trap.value,
          context: contextOf(),
          test: window.location.protocol === "http:" || undefined,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        const code = result.error;
        if (code === "email" && !typedEmail) {
          typedEmail = true;
          emailBox.hidden = false;
          email.focus();
        }
        error.textContent =
          code === "message" ? words.errMessage : code === "email" ? words.errEmail : code === "slow_down" ? words.errSlow : code === "too_big" ? words.errLong : words.errFailed;
        return;
      }
      form.hidden = true;
      done.hidden = false;
      thanks.textContent = wantsReply.checked ? `${words.thanks} ${words.thanksReply}` : words.thanks;
      refLine.textContent = result.ref ? words.ref(result.ref) : "";
      refLine.hidden = !result.ref;
      closeButton.focus();
    } catch {
      error.textContent = words.errFailed;
    } finally {
      send.disabled = false;
      send.textContent = words.send;
    }
  });

  dialog.showModal();
  message.focus();
}
