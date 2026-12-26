import { useEffect, useState } from "react";
import { pageAt, SITE } from "./pages.js";

// The address bar. What's on screen is one of two things:
//   page     a page with its own address (pages.js)
//   screen   one of the hub's other screens (the glossary, the Fire and so on). These have no address of their own:
//            they show at "/". The browser remembers which one it was, so a reload stays on it.
//
// A tale read in another language says so in its address (/tales/running?lang=es), so a reload or a shared link keeps it.
//
// go(path)      opens a page; go("/", "fire") opens a screen
// up(path)      the back buttons: back to where the reader was if that's the page they came from, or else opens it
// setLang(lang) the language of the tale on screen
export function useAddress() {
  const [at, setAt] = useState(now);

  useEffect(() => {
    // An address that isn't a page shows the nearest one, so the address bar says so too
    const { search, hash } = window.location;
    window.history.replaceState(window.history.state, "", pageAt(window.location.pathname).path + search + hash);

    // The browser's own back and forward
    const onPop = () => setAt(now());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // The build gives each page its own <head>. This keeps it right as the reader moves about: a phone's share button
  // sends the canonical address, not the one in the address bar.
  useEffect(() => {
    document.title = at.page.title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE + inLang(at.page.path, at.lang));
  }, [at.page, at.lang]);

  const go = (path, screen = null) => {
    window.history.pushState({ screen, from: at.screen || at.page.path }, "", path);
    setAt(now());
    window.scrollTo(0, 0);
  };
  const setLang = (lang) => {
    window.history.replaceState(window.history.state, "", inLang(at.page.path, lang));
    setAt(now());
    window.scrollTo(0, 0);
  };
  const up = (path) => {
    if (window.history.state?.from === path) window.history.back();
    else go(path);
  };

  return { ...at, go, up, setLang };
}

// What the address bar says now. A language the page isn't in is English.
function now() {
  const page = pageAt(window.location.pathname);
  const lang = new URLSearchParams(window.location.search).get("lang");
  return {
    page,
    screen: window.history.state?.screen || null,
    lang: Object.keys(page.tale?.translations || {}).includes(lang) ? lang : "en",
  };
}

export const inLang = (path, lang) => (lang === "en" ? path : `${path}?lang=${lang}`);
