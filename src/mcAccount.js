// The michaelcaffrey.ai account: one sign-in for every app at *.michaelcaffrey.ai.
//
// This file is the same in every app: michaelcaffrey.ai, TripForge, Lotero, Little Steps, HomeSked, ShelfLife,
// DollarDecay, The 21M Hotel and DOMVS. To change it, change it in one, then copy it to all the others. (It has no imports, so it
// works in any of them.)
//
// How it works. The apps share one Supabase project, so everyone already has one account. But supabase-js keeps a
// sign-in in localStorage, which belongs to one website, so each app needed its own sign-in. accountStorage keeps it in
// a cookie for the whole of michaelcaffrey.ai instead, which every app there can read. Sign in to one app and you're
// signed in to all of them, in that browser. Sign out of one and you're signed out of all of them.
//
// What keeps that safe:
//  - No app takes a sign-in from a link. (createClient gets detectSessionInUrl: false, and takeAuthFromAddress clears
//    them out of the address bar.) Anyone can make a link with a sign-in to their own account in it. With one sign-in
//    for every app, whoever opened it would be saving everything, in every app, to that account. Password resets use
//    the code in the email instead (on the account page, and in HomeSked).
//  - Lotero's guests (anonymous accounts) stay in Lotero. Their sign-in is kept in Lotero's own localStorage, never in
//    the cookie, so no other app ever counts a guest as signed in.
//  - Signing out is { scope: 'local' }: every app, in this browser. ('global' would end the account's sign-ins on
//    every other device too.)
//  - When the account changes in another app (signed out, or someone else signed in), watchAccount reloads this one
//    the next time it's looked at, so it never shows one account's things to another.
//
// Somewhere that isn't michaelcaffrey.ai (a Vercel preview, localhost), or where cookies are blocked, a sign-in is kept
// in this app's localStorage, the way it was before: it works, but only in that app.

export const ACCOUNT_NAME = "michaelcaffrey.ai account";
export const HUB_URL = "https://www.michaelcaffrey.ai";
export const ACCOUNT_URL = `${HUB_URL}/account`;
export const CONTACT_EMAIL = "michaelcaffrey@michaelcaffrey.ai";

// The Terms of Use and Privacy Policy cover every app. `version` is the date they were last changed. It's saved on an
// account when someone agrees to them (signUpData).
export const LEGAL = {
  version: "2026-12-11",
  terms: `${HUB_URL}/terms`,
  privacy: `${HUB_URL}/privacy`,
  termsEs: `${HUB_URL}/es/terms`,
  privacyEs: `${HUB_URL}/es/privacy`,
};
export const legalLinks = (lang = "en") =>
  String(lang).toLowerCase().startsWith("es") ? { terms: LEGAL.termsEs, privacy: LEGAL.privacyEs } : { terms: LEGAL.terms, privacy: LEGAL.privacy };

// The same words in every app.
export const COPY = {
  oneAccount: "One michaelcaffrey.ai account works in every app.",
  signOutNote: "Signing out here signs you out of every michaelcaffrey.ai app in this browser.",
  forgot: "Forgot password?",
};

// Every form that makes an account has the same two boxes, in these words. The first must be ticked to make the
// account: `agree` is [before, terms, between, privacy, after], with the two names linked (legalLinks), opening in a new
// tab so what's typed stays. The second, for the newsletter, starts unticked and is up to them (signUpData). `mustAgree`
// is what to say when the first one isn't ticked.
const SIGN_UP_WORDS = {
  en: {
    agree: ["I agree to the ", "Terms of Use", " and ", "Privacy Policy", "."],
    newsletter: "Send me the michaelcaffrey.ai newsletter when it starts.",
    newsletterNote: "Optional. You can stop it anytime.",
    mustAgree: "To create an account, tick the box to agree to the Terms of Use and Privacy Policy.",
  },
  es: {
    agree: ["Acepto los ", "Términos de uso", " y la ", "Política de privacidad", "."],
    newsletter: "Quiero recibir el boletín de michaelcaffrey.ai cuando empiece.",
    newsletterNote: "Opcional. Puedes cancelarlo cuando quieras.",
    mustAgree: "Para crear una cuenta, marca la casilla para aceptar los Términos de uso y la Política de privacidad.",
  },
};
export const signUpWords = (lang = "en") => (String(lang).toLowerCase().startsWith("es") ? SIGN_UP_WORDS.es : SIGN_UP_WORDS.en);

// Supabase checks this too. Every app asks for the same.
export const MIN_PASSWORD = 6;

// Where the sign-in is kept. supabase-js adds "-code-verifier" and "-user" to it for its own use.
export const STORAGE_KEY = "mc-account";
const GUEST_KEY = `${STORAGE_KEY}-guest`; // a guest's sign-in: this app's localStorage only (see above)

// The websites that share a sign-in. lvh.me is for trying it out: every name under it points to this computer
// (http://tripforge.lvh.me:5173 and so on).
const ROOTS = ["michaelcaffrey.ai", "lvh.me"];
const CHUNK = 3000; // a browser keeps about 4,000 characters in one cookie, its name and settings included
const MAX_AGE = 400 * 24 * 60 * 60; // the longest a browser keeps a cookie

const inBrowser = typeof window !== "undefined" && typeof document !== "undefined";

export function sharedDomain(host = inBrowser ? window.location.hostname : "") {
  const h = String(host).toLowerCase();
  return ROOTS.find((root) => h === root || h.endsWith(`.${root}`)) || null;
}

// ── This app's localStorage ──
const local = {
  get: (k) => { try { return window.localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => window.localStorage.setItem(k, v), // (throws when it's full or blocked: supabase-js reports that)
  remove: (k) => { try { window.localStorage.removeItem(k); } catch { /* blocked */ } },
};

// ── The cookie ──
// A value is cut into pieces of CHUNK characters: <key>.0, <key>.1 and so on. Each starts with "<id>.<pieces>~", the
// same in all of them, so a reader can tell when another app was part way through changing them, and read again.
function jar() {
  const out = {};
  for (const part of document.cookie.split(";")) {
    const at = part.indexOf("=");
    if (at > 0) out[part.slice(0, at).trim()] = part.slice(at + 1).trim();
  }
  return out;
}

function attributes(maxAge) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  return `; Domain=${sharedDomain()}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function readCookie(key) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const all = jar();
    const parts = [];
    let tag = null, torn = false;
    for (let i = 0; all[`${key}.${i}`] !== undefined; i++) {
      const piece = all[`${key}.${i}`], at = piece.indexOf("~");
      if (at < 0 || (tag !== null && piece.slice(0, at) !== tag)) { torn = true; break; }
      tag = piece.slice(0, at);
      parts.push(piece.slice(at + 1));
    }
    if (parts.length === 0 && !torn) return null;
    if (!torn && Number(tag.split(".")[1]) === parts.length) {
      try { return decodeURIComponent(parts.join("")); } catch { /* cut short: read again */ }
    }
  }
  return null;
}

function clearCookie(key, from = 0) {
  const all = jar();
  for (let i = from; all[`${key}.${i}`] !== undefined; i++) document.cookie = `${key}.${i}=${attributes(0)}`;
}

function writeCookie(key, value) {
  const coded = encodeURIComponent(value);
  const count = Math.max(1, Math.ceil(coded.length / CHUNK));
  const tag = `${Math.random().toString(36).slice(2, 8)}.${count}`;
  for (let i = 0; i < count; i++) {
    document.cookie = `${key}.${i}=${tag}~${coded.slice(i * CHUNK, (i + 1) * CHUNK)}${attributes(MAX_AGE)}`;
  }
  clearCookie(key, count); // (what's left of a longer one)
  if (readCookie(key) !== value) throw new Error("This browser didn’t keep the sign-in. Check that cookies are allowed, then try again.");
}

// Whether the sign-in can be shared here: on michaelcaffrey.ai, with cookies allowed. (Asked once.)
let sharing;
function shared() {
  if (sharing === undefined) {
    sharing = false;
    if (inBrowser && sharedDomain()) {
      try {
        document.cookie = `${STORAGE_KEY}-check=1${attributes(60)}`;
        sharing = jar()[`${STORAGE_KEY}-check`] === "1";
        document.cookie = `${STORAGE_KEY}-check=${attributes(0)}`;
      } catch { sharing = false; }
    }
  }
  return sharing;
}

const parse = (raw) => { try { return raw ? JSON.parse(raw) : null; } catch { return null; } };
const isGuest = (session) => session?.user?.is_anonymous === true;

// The account this page last saw in the cookie, or made it for. A change it didn't make came from another app (see
// watchAccount). undefined: not watching.
let seenId;

// The storage supabase-js keeps the sign-in in (createClient's auth.storage). `fallback` is used where the sign-in
// can't be shared, instead of plain localStorage.
export function makeAccountStorage(fallback) {
  const alone = fallback || { getItem: local.get, setItem: local.set, removeItem: local.remove };
  return {
    getItem(key) {
      if (!shared()) return alone.getItem(key);
      const value = readCookie(key);
      if (value !== null || key !== STORAGE_KEY) return value;
      return local.get(GUEST_KEY); // nobody's signed in to the account: a guest of this app, if there is one
    },
    setItem(key, value) {
      if (!shared()) return alone.setItem(key, value);
      if (key !== STORAGE_KEY) return writeCookie(key, value);
      const session = parse(value);
      if (isGuest(session)) return local.set(GUEST_KEY, value);
      writeCookie(key, value);
      if (seenId !== undefined) seenId = session?.user?.id || null;
      // A guest who has just made their account (same id) isn't a guest any more. Another guest stays, for when the
      // account signs out.
      if (parse(local.get(GUEST_KEY))?.user?.id === session?.user?.id) local.remove(GUEST_KEY);
    },
    removeItem(key) {
      if (!shared()) return alone.removeItem(key);
      if (key === STORAGE_KEY && readCookie(key) === null) return local.remove(GUEST_KEY); // (it was the guest)
      clearCookie(key);
      if (key === STORAGE_KEY && seenId !== undefined) seenId = null;
    },
  };
}
export const accountStorage = makeAccountStorage();

// Moves a sign-in an app kept under its old name (before this file) to where it's kept now, so nobody's signed out,
// and no guest loses what they've played. If the account is already signed in here, that's the one that's kept.
function moveOld(oldKeys, storage) {
  for (const old of oldKeys) {
    const raw = local.get(old);
    if (raw === null) continue;
    const session = parse(raw);
    try {
      if (session?.refresh_token && session?.user) {
        if (!shared()) { if (storage.getItem(STORAGE_KEY) === null) storage.setItem(STORAGE_KEY, raw); }
        else if (isGuest(session)) { if (local.get(GUEST_KEY) === null) local.set(GUEST_KEY, raw); }
        else if (readCookie(STORAGE_KEY) === null) writeCookie(STORAGE_KEY, raw);
      }
    } catch {
      continue; // (couldn't be kept: leave it where it was, and try again next time)
    }
    [old, `${old}-code-verifier`, `${old}-user`].forEach(local.remove);
  }
}

// What goes in createClient(url, key, { auth: accountAuth() }).
//   oldKeys: where this app kept its sign-in before (moved over once).
//   fallback: storage for where the sign-in can't be shared (default: localStorage).
export function accountAuth({ oldKeys = [], fallback } = {}) {
  const storage = fallback ? makeAccountStorage(fallback) : accountStorage;
  if (inBrowser) moveOld(oldKeys, storage);
  return {
    storageKey: STORAGE_KEY,
    storage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  };
}

// The sign-in as it's stored now, read without supabase-js: { user, access_token, ... } or null. (It may need
// renewing: supabase-js does that.)
export function readStoredSession() {
  return inBrowser ? parse(accountStorage.getItem(STORAGE_KEY)) : null;
}

// The account signed in to every app (never a guest): its email, or null.
export function sharedAccountEmail() {
  const session = shared() ? parse(readCookie(STORAGE_KEY)) : readStoredSession();
  return session && !isGuest(session) ? session.user?.email || null : null;
}
const sharedUserId = () => (shared() ? parse(readCookie(STORAGE_KEY))?.user?.id || null : null);

// Ends the sign-in on this device without asking the server (for when that can't be reached). Prefer
// supabase.auth.signOut({ scope: 'local' }), which also ends it on the server.
export function forgetStoredSession() {
  if (inBrowser) accountStorage.removeItem(STORAGE_KEY);
}

// The newsletter (there isn't one yet). mc_newsletter on the account is when they asked for it (an ISO date), or null
// once they've said stop (the switch on the account page). When it starts, the list is the confirmed accounts that
// have it:
//   select email from auth.users where email_confirmed_at is not null and raw_user_meta_data->>'mc_newsletter' is not null;
export const newsletterData = (wanted) => ({ mc_newsletter: wanted ? new Date().toISOString() : null });

// The data to save with a new account, once they've ticked the box for the Terms of Use and Privacy Policy: that they
// agreed to them, and which ones, and, if they ticked the newsletter's box, that they asked for it.
export const signUpData = (extra = {}, { newsletter = false } = {}) => ({
  ...extra,
  ...(newsletter ? newsletterData(true) : {}),
  mc_terms_accepted: LEGAL.version,
});

// Takes anything an email link put in the address bar (#access_token=… and so on) out of it, without using it (see the
// top). Call it before createClient. Returns null, or { type } for what the link said it was ("signup", "recovery",
// "email_change"…, or "expired" when it's failed).
const LINK_PARAMS = ["access_token", "refresh_token", "expires_in", "expires_at", "token_type", "type", "provider_token", "provider_refresh_token", "error", "error_code", "error_description"];
export function takeAuthFromAddress() {
  if (!inBrowser) return null;
  try {
    const url = new URL(window.location.href);
    const hash = new URLSearchParams(url.hash.slice(1)), query = url.searchParams;
    const has = (k) => hash.has(k) || query.has(k);
    if (!has("access_token") && !has("refresh_token") && !has("error_code")) return null;
    const type = has("error_code") ? "expired" : hash.get("type") || query.get("type") || "";
    LINK_PARAMS.forEach((k) => { hash.delete(k); query.delete(k); });
    url.hash = hash.toString();
    window.history.replaceState(window.history.state, "", url.href);
    return { type };
  } catch {
    if (/access_token|refresh_token/i.test(window.location.href)) window.history.replaceState(null, "", `${window.location.origin}${window.location.pathname}`);
    return { type: "" };
  }
}

// Reloads this app when the account changes in another one (signed out, or a different account signed in), the next
// time this app is looked at. Its own sign-ins and sign-outs don't count. Returns a function that stops watching.
export function watchAccount() {
  if (!inBrowser || !shared()) return () => {};
  seenId = sharedUserId();
  const check = () => {
    if (document.visibilityState === "hidden") return;
    if (sharedUserId() !== seenId) window.location.reload();
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("focus", check);
  return () => {
    seenId = undefined;
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("focus", check);
  };
}

// A link to the account page (sign in, create an account, reset a password) that comes back here afterwards.
// mode: "signin" | "signup" | "reset". lang: "en" | "es" (otherwise the page goes by the browser's language). Only this
// page's address goes with it, never what's after ? or #.
export function accountPageUrl({ mode, lang, back = inBrowser ? window.location.origin + window.location.pathname : "" } = {}) {
  const url = new URL(ACCOUNT_URL);
  if (mode) url.searchParams.set("mode", mode);
  if (lang) url.searchParams.set("lang", String(lang).toLowerCase().startsWith("es") ? "es" : "en");
  if (back) url.searchParams.set("next", back);
  return url.href;
}

// Whether an address is one of the apps (for the account page's "next"): https, on michaelcaffrey.ai (or lvh.me for
// trying it out, on http too).
export function isAppAddress(href) {
  try {
    const url = new URL(href);
    const root = sharedDomain(url.hostname);
    return !!root && (url.protocol === "https:" || (root === "lvh.me" && url.protocol === "http:"));
  } catch {
    return false;
  }
}
