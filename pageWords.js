// What each page says, for its HTML (see mcWords.js), in English. The tales and the floors come from the app's own files,
// so a new one gets its words here by itself. The bitcoin address on the pages is left out on purpose.
import { a, esc, h1, list, p } from "./mcWords.js";
import { FICTION_NOTE, HOME, floorPath, talePath } from "./src/pages.js";
import { TALES_DATA } from "./src/tales.js";
import { FLOORS_DATA } from "./src/floors.js";

const NAME = "The 21M Hotel";
const front = `<p>${a("/", NAME)}</p>`;
const both = `<p>${a("/tales", "Tales from the Hotel")}</p><p>${a("/floors", "Get to Know the Floors")}</p>`;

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
  if (page === HOME) return [h1(NAME), p(HOME.description), both].join("");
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
  throw new Error(`pageWords.js has no words for ${page.path}`);
}
