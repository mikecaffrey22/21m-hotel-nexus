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
// Accounts made before `version` are asked to agree to the change (termsNotice). `applies` is the date in the Terms' first
// lines, when most of it applies to them even if they haven't.
export const LEGAL = {
  version: "2026-12-25",
  applies: "2027-01-24",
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

// When the terms change in a way that matters, everyone who agreed to older ones is asked to agree, by the footer in the
// apps with accounts (mcShell.js). termsNotice() is true when whoever is signed in here should be asked. What they answer
// goes in a cookie every app can read: the version once they've agreed, or "later", which lasts a week.
const TERMS_SEEN = "mc-terms-seen";
const AUTH_URL = "https://mfgxoyxsscpcpahvtdsa.supabase.co/auth/v1/user";
const AUTH_KEY = "sb_publishable_lUXeLxKw0BzOijRkekfKVA_3Qs3t4_R"; // a publishable key: made to be in the page
export function termsNotice() {
  const user = readStoredSession()?.user;
  if (!user || user.is_anonymous) return false;
  if (String(user.user_metadata?.mc_terms_accepted || "") >= LEGAL.version) return false;
  if (String(user.created_at || "").slice(0, 10) > LEGAL.version) return false; // (they agreed to these to make it)
  const answer = jar()[TERMS_SEEN] || local.get(TERMS_SEEN) || "";
  return answer !== "later" && answer < LEGAL.version;
}
function termsAnswer(value, seconds) {
  try {
    if (shared()) document.cookie = `${TERMS_SEEN}=${value}${attributes(seconds)}`;
    else if (value !== "later") local.set(TERMS_SEEN, value);
  } catch { /* storage is off: they're asked again next time */ }
}
export const termsLater = () => termsAnswer("later", 7 * 24 * 60 * 60);
// Saves on their account that they agreed, to which version and when, as making an account does. True once it's saved.
export async function agreeToTerms() {
  const session = readStoredSession();
  if (!session?.access_token) return false;
  try {
    const response = await fetch(AUTH_URL, {
      method: "PUT",
      headers: { apikey: AUTH_KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ data: { mc_terms_accepted: LEGAL.version, mc_terms_accepted_at: new Date().toISOString() } }),
    });
    if (!response.ok) return false;
    termsAnswer(LEGAL.version, MAX_AGE);
    return true;
  } catch {
    return false;
  }
}

// michaelcaffrey.ai Plus: the one paid plan that turns on the AI in every app that has it (TripForge, Little Steps,
// ShelfLife). Who has it, and this month's AI allowance, live in the database (supabase/ai-plan.sql in the hub); each
// app's AI server checks them (api/_lib/aiGate.js). The prices here are only words: they must match the prices in
// Stripe (the MC_PLUS_PRICE_MONTHLY / _YEARLY secrets).
// open: false while Plus isn't on sale. Every app then says "Coming soon" where Get Plus goes, with no price, and
// startPlusCheckout doesn't start. To sell it, make it true here and copy this file to every app ("Selling Plus" in the
// hub's SHARED-SHELL.md).
export const PLUS = { open: false, name: "michaelcaffrey.ai Plus", monthly: "$5.99", yearly: "$49", allowance: "$3" }; // (allowance: mc_ai_plans in ai-plan.sql)
const PLUS_WORDS = {
  en: {
    title: "The AI is part of Plus",
    body: !PLUS.open ? `${PLUS.name} will turn on the AI in TripForge, Little Steps and ShelfLife. It will also let you keep one of the nine regional cellar styles in CellarLife.`
      : `${PLUS.name} turns on the AI in TripForge, Little Steps and ShelfLife, up to ${PLUS.allowance} of AI use a month (roughly 100 short questions; planning a whole trip uses more). It also lets you keep one of the nine regional cellar styles in CellarLife. It’s ${PLUS.monthly} a month or ${PLUS.yearly} a year, and renews automatically until you cancel. Cancel anytime.`,
    soon: "Coming soon",
    get: `Get Plus · ${PLUS.monthly} a month`,
    getYearly: `Or ${PLUS.yearly} a year`,
    manage: "Manage Plus",
    have: "You have Plus.",
    used: (percent) => `You’ve used ${percent}% of this month’s AI. It starts again on the 1st.`,
    ends: "Plus ends at the end of this billing period.",
    account: PLUS.open ? "Create an account or sign in to get Plus." : "The AI is part of Plus, which is coming soon. If you already have Plus, sign in.",
    allowance: "You’ve used this month’s AI allowance. It starts again on the 1st.",
    welcome: "Welcome to Plus. The AI is on. To cancel anytime, open your account page and choose Manage Plus.",
    notReady: "Plus is coming soon.",
    failed: "Couldn’t open checkout. Try again in a moment.",
  },
  es: {
    title: "La IA es parte de Plus",
    body: !PLUS.open ? `${PLUS.name} activará la IA en TripForge, Little Steps y ShelfLife. También te permitirá conservar uno de los nueve estilos regionales de cava en CellarLife.`
      : `${PLUS.name} activa la IA en TripForge, Little Steps y ShelfLife, hasta ${PLUS.allowance} de uso de IA al mes (unas 100 preguntas cortas; planear un viaje completo usa más). También te permite conservar uno de los nueve estilos regionales de cava en CellarLife. Cuesta ${PLUS.monthly} al mes o ${PLUS.yearly} al año, y se renueva automáticamente hasta que lo canceles. Cancela cuando quieras.`,
    soon: "Próximamente",
    get: `Obtén Plus · ${PLUS.monthly} al mes`,
    getYearly: `O ${PLUS.yearly} al año`,
    manage: "Administrar Plus",
    have: "Tienes Plus.",
    used: (percent) => `Has usado el ${percent}% de la IA de este mes. Vuelve a empezar el día 1.`,
    ends: "Plus termina al final de este periodo de facturación.",
    account: PLUS.open ? "Crea una cuenta o inicia sesión para obtener Plus." : "La IA es parte de Plus, que estará disponible próximamente. Si ya tienes Plus, inicia sesión.",
    allowance: "Ya usaste la IA incluida este mes. Vuelve a empezar el día 1.",
    welcome: "Bienvenido a Plus. La IA está activada. Para cancelar cuando quieras, abre la página de tu cuenta y elige Administrar Plus.",
    notReady: "Plus estará disponible próximamente.",
    failed: "No se pudo abrir el pago. Inténtalo de nuevo en un momento.",
  },
};
export const plusWords = (lang = "en") => (String(lang).toLowerCase().startsWith("es") ? PLUS_WORDS.es : PLUS_WORDS.en);

// The account's plan, from the database: { signed_in, guest, plan, active, allowed, cancel_at_period_end, renews,
// used_percent }, or null if it couldn't be asked.
export async function plusStatus(supabase) {
  const { data, error } = await supabase.rpc("mc_ai_status");
  return error ? null : data;
}

// Calls mc-checkout or mc-billing-portal and goes to the Stripe page it answers with. Returns { error } when it
// can't: "sign_in", "account" (a guest), "has_plus", "no_billing", "not_ready" (Plus isn't on sale yet) or "failed".
async function goToStripe(supabase, name, body) {
  try {
    const { data, error } = await supabase.functions.invoke(name, { body });
    if (error) {
      let code = "failed";
      try { code = (await error.context.json()).error || code; } catch { /* no reason given */ }
      return { error: code };
    }
    if (!data?.url) return { error: "failed" };
    window.location.assign(data.url);
    return {};
  } catch {
    return { error: "failed" };
  }
}
const herePath = () => (inBrowser ? window.location.pathname + window.location.search : "/");

// Before paying: what Plus costs, that it renews until it's cancelled, and how to cancel, with a box to tick. The laws on
// plans that renew (ROSCA, and California's and New York's) want all of that seen and agreed to before anyone's charged,
// apart from the other terms. mc-checkout won't open Stripe without the agreement, and keeps a record of it. If these
// words change, change `version` too: it goes in the record.
const AGREEMENT = {
  version: "2026-12-25",
  en: {
    title: "Before you pay",
    price: { month: `${PLUS.monthly} a month`, year: `${PLUS.yearly} a year` },
    renews: {
      month: `It renews automatically. You’re charged ${PLUS.monthly} today, and ${PLUS.monthly} again every month until you cancel, plus any tax shown at checkout.`,
      year: `It renews automatically. You’re charged ${PLUS.yearly} today, and ${PLUS.yearly} again every year until you cancel, plus any tax shown at checkout.`,
    },
    cancel: ["Cancel online anytime: open ", "your account page", " and choose Manage Plus. You keep Plus until the end of the time you’ve paid for, and aren’t charged again."],
    ai: `The AI works up to ${PLUS.allowance} of use a month: roughly 100 short questions. Planning a whole trip uses more.`,
    refunds: "There’s no refund for part of a month or year, unless the law gives you one.",
    box: {
      month: `I agree that Plus renews automatically at ${PLUS.monthly} a month until I cancel.`,
      year: `I agree that Plus renews automatically at ${PLUS.yearly} a year until I cancel.`,
    },
    terms: ["The ", "Terms of Use", " and ", "Privacy Policy", " apply too."],
    go: "Continue to payment",
    back: "Not now",
    must: "Tick the box first, to agree that Plus renews automatically.",
    young: ["Plus is for adults", "You need to be 18 or older to buy Plus. If your account has the wrong birth month or year, email michaelcaffrey@michaelcaffrey.ai."],
    close: "Close",
  },
  es: {
    title: "Antes de pagar",
    price: { month: `${PLUS.monthly} al mes`, year: `${PLUS.yearly} al año` },
    renews: {
      month: `Se renueva automáticamente. Se te cobran ${PLUS.monthly} hoy y ${PLUS.monthly} otra vez cada mes hasta que canceles, más los impuestos que se muestren al pagar.`,
      year: `Se renueva automáticamente. Se te cobran ${PLUS.yearly} hoy y ${PLUS.yearly} otra vez cada año hasta que canceles, más los impuestos que se muestren al pagar.`,
    },
    cancel: ["Cancela en línea cuando quieras: abre ", "la página de tu cuenta", " y elige Administrar Plus. Conservas Plus hasta que termine el tiempo que ya pagaste, y no se te vuelve a cobrar."],
    ai: `La IA funciona hasta ${PLUS.allowance} de uso al mes: unas 100 preguntas cortas. Planear un viaje completo usa más.`,
    refunds: "No hay reembolso por parte de un mes o de un año, salvo que la ley te lo dé.",
    box: {
      month: `Acepto que Plus se renueve automáticamente por ${PLUS.monthly} al mes hasta que yo lo cancele.`,
      year: `Acepto que Plus se renueve automáticamente por ${PLUS.yearly} al año hasta que yo lo cancele.`,
    },
    terms: ["También se aplican los ", "Términos de uso", " y la ", "Política de privacidad", "."],
    go: "Continuar al pago",
    back: "Ahora no",
    must: "Primero marca la casilla para aceptar que Plus se renueva automáticamente.",
    young: ["Plus es para adultos", "Tienes que tener 18 años o más para comprar Plus. Si tu cuenta tiene mal el mes o el año de nacimiento, escribe a michaelcaffrey@michaelcaffrey.ai."],
    close: "Cerrar",
  },
};

const AGREEMENT_CSS = `
  :host { all: initial; }
  *, *::before, *::after { box-sizing: border-box; }
  dialog {
    width: min(28rem, calc(100vw - 24px)); max-height: calc(100dvh - 24px); overflow: auto; margin: auto; padding: 0;
    border: 0; border-radius: 16px; background: #fff; color: #1b1b1b; box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
    font: 400 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-text-size-adjust: 100%;
  }
  dialog::backdrop { background: rgba(0, 0, 0, 0.55); }
  form { display: grid; gap: 14px; padding: 22px 20px 20px; }
  h2, p, ul { margin: 0; }
  h2 { font-size: 20px; font-weight: 650; line-height: 1.25; }
  .price { font-size: 18px; font-weight: 650; }
  ul { padding-left: 20px; display: grid; gap: 8px; }
  a { color: inherit; text-underline-offset: 3px; }
  label { display: flex; gap: 12px; align-items: flex-start; padding: 12px; border-radius: 12px; font-weight: 600; cursor: pointer;
    border: 1px solid color-mix(in srgb, currentColor 45%, transparent); }
  input { width: 22px; height: 22px; margin: 1px 0 0; flex: none; accent-color: #f7931a; cursor: pointer; }
  .small { font-size: 14px; }
  .error { color: #b42318; font-weight: 600; }
  .error:empty { display: none; }
  .buttons { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; }
  button { min-height: 44px; padding: 0 18px; border-radius: 999px; font: inherit; font-weight: 600; cursor: pointer;
    border: 1px solid color-mix(in srgb, currentColor 45%, transparent); background: transparent; color: inherit; }
  .go { background: #f7931a; border-color: #f7931a; color: #000; }
  h2:focus { outline: none; }
  a:focus-visible, button:focus-visible, input:focus-visible { outline: 3px solid #1b1b1b; outline-offset: 2px; }
  @media (prefers-color-scheme: dark) {
    dialog { background: #1d1d1f; color: #f2f2f2; }
    .error { color: #ff9b8f; }
    a:focus-visible, button:focus-visible, input:focus-visible { outline-color: #f2f2f2; }
  }
`;

function make(tag, props, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) node.setAttribute(key, value);
  node.append(...kids);
  return node;
}

// Shows a pop-up over whatever's on screen, `fill`ed with what's in it, and answers what it was closed with.
function popUp(lang, fill) {
  const host = make("div", { "data-mc-plus": "" });
  const form = make("form", { novalidate: "" });
  const dialog = make("dialog", { "aria-labelledby": "title", lang }, form);
  host.attachShadow({ mode: "open" }).append(make("style", {}, AGREEMENT_CSS), dialog);
  // An app's own pop-up may be open under this one: its keys (Escape, Tab) and focus are for this one now
  for (const type of ["keydown", "keyup", "focusin", "click", "pointerdown"]) host.addEventListener(type, (event) => event.stopPropagation());
  return new Promise((answer) => {
    let result = false;
    fill(form, (value) => { result = value; dialog.close(); });
    dialog.addEventListener("close", () => {
      host.remove();
      answer(result);
    });
    document.body.append(host);
    dialog.showModal();
    form.querySelector("h2").focus();
  });
}
const heading = (text) => make("h2", { id: "title", tabindex: "-1" }, text);

// The agreement: true once they've ticked the box and gone on, false if they closed it.
const agreeToRenewal = (interval, lang) => popUp(lang, (form, close) => {
  const words = AGREEMENT[lang], every = interval === "year" ? "year" : "month", legal = legalLinks(lang);
  const away = (href, text) => make("a", { href, target: "_blank", rel: "noopener" }, text);
  const box = make("input", { type: "checkbox", "aria-describedby": "error" });
  const error = make("p", { id: "error", class: "error", role: "alert" });
  const back = make("button", { type: "button" }, words.back);
  form.append(
    heading(words.title),
    make("p", { class: "price" }, `${PLUS.name}: ${words.price[every]}`),
    make("ul", {},
      make("li", {}, make("strong", {}, words.renews[every])),
      make("li", {}, words.cancel[0], away(ACCOUNT_URL, words.cancel[1]), words.cancel[2]),
      make("li", {}, words.ai),
      make("li", {}, words.refunds)),
    make("label", {}, box, make("span", {}, words.box[every])),
    error,
    make("p", { class: "small" }, words.terms[0], away(legal.terms, words.terms[1]), words.terms[2], away(legal.privacy, words.terms[3]), words.terms[4]),
    make("div", { class: "buttons" }, back, make("button", { type: "submit", class: "go" }, words.go)));
  back.addEventListener("click", () => close(false));
  box.addEventListener("change", () => { error.textContent = ""; });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (box.checked) return close(true);
    error.textContent = words.must;
    box.focus();
  });
});

const sayTooYoung = (lang) => popUp(lang, (form, close) => {
  const words = AGREEMENT[lang];
  form.append(heading(words.young[0]), make("p", {}, words.young[1]),
    make("div", { class: "buttons" }, make("button", { type: "submit", class: "go" }, words.close)));
  form.addEventListener("submit", (event) => { event.preventDefault(); close(false); });
});

// Get Plus: the agreement above, then Stripe's page. Returns { error } as goToStripe does, or { cancelled: true } if they
// closed a pop-up (nothing to say: they know). `lang`: "en" or "es" (otherwise the page's). `open`: whether it's on sale.
export async function startPlusCheckout(supabase, { open = PLUS.open, interval = "month", returnPath = herePath(), lang = inBrowser ? document.documentElement.lang : "en" } = {}) {
  const speak = String(lang).toLowerCase().startsWith("es") ? "es" : "en";
  // Closed: back to the button they pressed (once it's on again: the apps turn it off while this is going on)
  const from = inBrowser ? document.activeElement : null;
  const closed = () => { setTimeout(() => from?.isConnected && from.focus({ preventScroll: true }), 80); return { cancelled: true }; };
  let status, adult;
  try {
    [status, adult] = await Promise.all([plusStatus(supabase), supabase.rpc("mc_age_at_least", { p_age: 18 })]);
    if (!status) return { error: (await supabase.auth.getSession()).data?.session ? "failed" : "sign_in" };
  } catch {
    return { error: "failed" };
  }
  if (!status.signed_in) return { error: "sign_in" };
  if (status.guest) return { error: "account" };
  if (status.active) return { error: "has_plus" };
  if (!open) return { error: "not_ready" };
  if (adult.data === false) { await sayTooYoung(speak); return closed(); } // (if it couldn't be asked, mc-checkout does)
  if (!(await agreeToRenewal(interval, speak))) return closed();
  return goToStripe(supabase, "mc-checkout", { interval, returnPath, lang: speak, agreed: AGREEMENT.version });
}
export const openPlusBilling = (supabase, { returnPath = herePath() } = {}) =>
  goToStripe(supabase, "mc-billing-portal", { returnPath });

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
