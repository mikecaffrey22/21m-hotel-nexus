// Every page with its own address, and what its <head> says. The app uses it for the address bar (address.js). The build
// uses it to write an HTML file for each page (vite.config.js), so an address opens directly, a reload stays on it, and
// a shared link shows that page's own title. A new tale or floor gets its address from here by itself.
//
// The Hotel is fiction: no bitcoin price, prediction or advice in any title or description.
import { TALES_DATA } from "./tales.js";
import { FLOORS_DATA } from "./floors.js";

export const SITE = "https://21mhotel.michaelcaffrey.ai";

export const talePath = (tale) => `/tales/${tale.id}`;
export const floorPath = (floor) => `/floors/${floor.id}`;

const sentence = (text) => (/[.?!]$/.test(text) ? text : `${text}.`);

export const HOME = {
  path: "/",
  title: "The 21M Hotel: short tales from 21,000,000 floors",
  description: "Short tales set in a hotel of 21,000,000 floors, with a guide to the floors and a glossary. Fiction, free to read.",
};

export const PAGES = [
  HOME,
  {
    path: "/tales",
    title: "Tales from The 21M Hotel",
    description: "Short stories set across the floors of a hotel 21,000,000 floors tall. Each one is a different floor, a different life. Read them in any order.",
  },
  ...TALES_DATA.map((tale) => ({
    path: talePath(tale),
    title: `${tale.title}: a tale from The 21M Hotel`,
    description: tale.teaser,
    tale,
  })),
  {
    path: "/floors",
    title: "The floors of The 21M Hotel",
    description: "A guide to a fictional hotel of 21,000,000 floors, stacked on ice: who lives where, and what they tell each other about it.",
  },
  ...FLOORS_DATA.map((floor) => ({
    path: floorPath(floor),
    title: floor.name.includes("21M Hotel") ? floor.name : `${floor.name} of The 21M Hotel`,
    description: `${sentence(floor.floorRange)} ${sentence(floor.tagline)} From the guide to The 21M Hotel, a fictional tower of 21,000,000 floors.`,
    floor,
  })),
];

// The page at an address. An address that isn't one (a mistyped tale, say) gets the nearest that is: the tales, the
// floors, or the front door.
export function pageAt(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const find = (wanted) => PAGES.find((page) => page.path === wanted);
  return find(path) || find(`/${path.split("/")[1]}`) || HOME;
}

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// The part of the <head> that differs from page to page. index.html has a comment where it goes.
export function headTags({ path, title, description }) {
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${SITE}${path}" />`,
  ].join("\n    ");
}
