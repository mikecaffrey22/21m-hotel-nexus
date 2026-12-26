// What each page says, for its HTML (see mcWords.js), in English. The tales, the floors, the glossary and the known
// holders come from the app's own files, so a new one gets its words here by itself. The live numbers aren't here, and the
// bitcoin address on the pages is left out on purpose.
import { a, esc, h1, list, p } from "./mcWords.js";
import { FICTION_NOTE, HOME, LEDGER_NOTE, REAL_NUMBERS_NOTE, floorPath, talePath } from "./src/pages.js";
import { TALES_DATA } from "./src/tales.js";
import { FLOORS_DATA } from "./src/floors.js";
import { GLOSSARY_DATA } from "./src/glossary.js";
import { HOLDERS_NOTE, HOTEL_STORY, KNOWN_ENTITIES } from "./src/holders.js";

const NAME = "The 21M Hotel";
const front = `<p>${a("/", NAME)}</p>`;
const inside = list([
  a("/tales", "Tales from the Hotel"),
  a("/floors", "Get to Know the Floors"),
  a("/glossary", "Glossary"),
  a("/fire", "The Fire"),
  a("/find-your-floor", "Find Your Floor"),
  a("/hotel-today", "The Hotel Today"),
]);

const taleWords = ({ title, subtitle, dedication, content, endnote, endnoteCloser, floor }) => [
  "<p>Tales from The 21M Hotel</p>",
  h1(title),
  ...[dedication, subtitle].filter(Boolean).map(p),
  // "---" is the line drawn between two parts
  ...content.map((part) => (part === "---" ? "<hr />" : p(part))),
  ...(endnote ? endnote.split("\n\n").map(p) : []),
  ...(endnoteCloser ? [p(endnoteCloser)] : []),
  p(`Floor: ${floor}`),
  `<p>${a("/tales", "Tales from the Hotel")}</p>`,
  front,
].join("");

const floorWords = ({ name, floorRange, tagline, description, lore, link }) => [
  h1(name),
  ...[floorRange, tagline, description, lore].map(p),
  ...(link ? [`<p>${a(link.url, link.label)}</p>`] : []),
  p(FICTION_NOTE),
  `<p>${a("/floors", "Get to Know the Floors")}</p>`,
  front,
].join("");

/** The words of a page from src/pages.js, as HTML. */
export function pageWords(page) {
  if (page.tale) return taleWords(page.tale);
  if (page.floor) return floorWords(page.floor);
  if (page === HOME) return [h1(NAME), p(HOME.description), inside].join("");
  if (page.path === "/tales") {
    return [
      h1("Tales from the Hotel"),
      p("Short stories set across the floors"),
      p("Each tale is a window into a different floor, a different life. Read them in any order."),
      ...TALES_DATA.flatMap((tale) => [`<h2>${a(talePath(tale), tale.title)}</h2>`, p(tale.teaser), p(`Floor: ${tale.floor}`)]),
      front,
    ].join("");
  }
  if (page.path === "/floors") {
    return [
      h1("Get to Know the Floors"),
      p("The Hotel is twenty-one million floors of civilization stacked on ice"),
      p(FICTION_NOTE),
      list(FLOORS_DATA.map((floor) => `${a(floorPath(floor), floor.name)}: ${esc(floor.floorRange)}`)),
      front,
    ].join("");
  }
  if (page.path === "/glossary") {
    return [
      h1("Glossary"),
      p("The language of the Hotel. Learn it or freeze."),
      ...GLOSSARY_DATA.flatMap(({ term, aka, definition }) => [`<h2>${esc(term)}</h2>`, ...(aka ? [p(`aka "${aka}"`)] : []), p(definition)]),
      front,
    ].join("");
  }
  if (page.path === "/fire") {
    return [
      h1("The Fire"),
      p("Live from the Bitcoin blockchain"),
      list(["Days the Fire has burned", "Floors occupied", "Floors still to be built", "Price per floor", "The Hotel's value", "The Fire's hashrate", "Until the next halving"].map(esc)),
      p(REAL_NUMBERS_NOTE),
      p("Numbers from mempool.space, updated every 30 seconds."),
      front,
    ].join("");
  }
  if (page.path === "/find-your-floor") {
    return [
      h1("Find Your Floor"),
      p("The Hotel knows where you belong. Check in below."),
      p("1 BTC = 100,000,000 sats"),
      p(LEDGER_NOTE),
      p(REAL_NUMBERS_NOTE),
      front,
    ].join("");
  }
  if (page.path === "/hotel-today") {
    return [
      h1("The Hotel Today"),
      p("Twenty-one million floors. See who left the lights on."),
      p(REAL_NUMBERS_NOTE),
      list(KNOWN_ENTITIES.map(({ name, type, note, total_holdings }) => esc(`${name}, ${type}: ${total_holdings.toLocaleString("en-US")} floors. ${note}`))),
      p(HOTEL_STORY),
      p(HOLDERS_NOTE),
      front,
    ].join("");
  }
  throw new Error(`pageWords.js has no words for ${page.path}`);
}
