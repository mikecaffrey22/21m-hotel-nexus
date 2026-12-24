import { useEffect, useState } from "react";
import { pageAt, SITE } from "./pages.js";

// The address bar. What's on screen is one of two things:
//   page     a page with its own address (pages.js)
//   screen   one of the hub's other screens (the glossary, the Fire and so on). These have no address of their own:
//            they show at "/", and a reload starts again at the front door.
//
// go(path)      opens a page; go("/", "fire") opens a screen
// up(path)      the back buttons: back to where the reader was if that's the page they came from, or else opens it
export function useAddress() {
  const [at, setAt] = useState(() => ({ page: pageAt(window.location.pathname), screen: null }));

  useEffect(() => {
    // An address that isn't a page shows the nearest one, so the address bar says so too
    const { search, hash } = window.location;
    window.history.replaceState(null, "", pageAt(window.location.pathname).path + search + hash);

    // The browser's own back and forward
    const onPop = () => setAt({ page: pageAt(window.location.pathname), screen: window.history.state?.screen || null });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // The build gives each page its own <head>. This keeps it right as the reader moves about: a phone's share button
  // sends the canonical address, not the one in the address bar.
  useEffect(() => {
    document.title = at.page.title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE + at.page.path);
  }, [at.page]);

  const go = (path, screen = null) => {
    window.history.pushState({ screen, from: at.screen || at.page.path }, "", path);
    setAt({ page: pageAt(path), screen });
    window.scrollTo(0, 0);
  };
  const up = (path) => {
    if (window.history.state?.from === path) window.history.back();
    else go(path);
  };

  return { ...at, go, up };
}
