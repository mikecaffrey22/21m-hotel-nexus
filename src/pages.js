// Every page with its own address, and what its <head> says. The app uses it for the address bar (address.js). The build
// uses it to write an HTML file for each page (vite.config.js), so an address opens directly, a reload stays on it, and
// a shared link shows that page's own title. A new tale or floor gets its address from here by itself.
//
// The Hotel is fiction: no bitcoin price, prediction or advice in any title or description.
import { TALES_DATA } from "./tales.js";
import { FLOORS_DATA } from "./floors.js";

export const SITE = "https://21mhotel.michaelcaffrey.ai";

// What a shared link shows, on every page: made by scripts/generate-share-picture.mjs. The apps that show it ask for a
// full address, so it's always the live site's.
const SHARE_PICTURE = {
  url: `${SITE}/share.jpg`,
  alt: "The 21M Hotel: short tales from a hotel of 21,000,000 floors. A tower with lit windows, sealed in a block of ice, with a flame at the top.",
};

// On the list of floors, and on each floor's own page
export const FICTION_NOTE = "The 21M Hotel is set in 2140, when all 21 million floors have been built. Everything here is fantasy, prediction, and hope for the future.";

// Under the numbers on every screen that shows a real price or what someone really holds
export const REAL_NUMBERS_NOTE = "Real bitcoin numbers, told as fiction. Not investment advice.";

// Under the box for an address on Find Your Floor
export const LEDGER_NOTE = "We look up your address on mempool.space. Your keys stay yours.";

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
    description: "A guide to a fictional hotel of 21,000,000 floors, stacked on ice: who lives where, and the story behind each floor.",
  },
  ...FLOORS_DATA.map((floor) => ({
    path: floorPath(floor),
    title: floor.name.includes("21M Hotel") ? floor.name : `${floor.name} of The 21M Hotel`,
    description: `${sentence(floor.floorRange)} ${sentence(floor.tagline)} From the guide to The 21M Hotel, a fictional tower of 21,000,000 floors.`,
    floor,
  })),
  {
    path: "/glossary",
    title: "The glossary of The 21M Hotel",
    description: "What the words of The 21M Hotel mean, from the Great Check-In and the Ghost Floors to the Ledger and the Eternal Fire.",
  },
  {
    path: "/fire",
    title: "The Fire: live bitcoin numbers from The 21M Hotel",
    description: "Live numbers from the Bitcoin blockchain, told as fiction: how long the Fire has burned, how many floors are built, and when the next halving comes.",
  },
  {
    path: "/find-your-floor",
    title: "Find Your Floor in The 21M Hotel",
    description: "Enter an amount of sats, the smallest part of a bitcoin, and see which floor of The 21M Hotel it would put you on and what life is like there.",
  },
  {
    path: "/hotel-today",
    title: "The Hotel Today: who owns the floors of The 21M Hotel",
    description: "Who holds bitcoin, shown as a tower of 21,000,000 floors: governments, ETFs, companies and the lost coins, with a ranked list of the known holders.",
  },
];

// Addresses that open another page
export const MOVED = { "/hotel": "/hotel-today" };

// The page at an address. An address that isn't one (a mistyped tale, say) gets the nearest that is: the tales, the
// floors, or the front door.
export function pageAt(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const find = (wanted) => PAGES.find((page) => page.path === (MOVED[wanted] || wanted));
  return find(path) || find(`/${path.split("/")[1]}`) || HOME;
}

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// The part of the <head> that differs from page to page. index.html has a comment where it goes.
export function headTags({ path, title, description, tale }) {
  const og = (property, content) => `<meta property="og:${property}" content="${escape(content)}" />`;
  const twitter = (name, content) => `<meta name="twitter:${name}" content="${escape(content)}" />`;
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${SITE}${path}" />`,
    og("type", tale ? "article" : "website"),
    og("site_name", "The 21M Hotel"),
    og("url", SITE + path),
    og("title", title),
    og("description", description),
    og("image", SHARE_PICTURE.url),
    og("image:type", "image/jpeg"),
    og("image:width", "1200"),
    og("image:height", "630"),
    og("image:alt", SHARE_PICTURE.alt),
    twitter("card", "summary_large_image"),
    twitter("title", title),
    twitter("description", description),
    twitter("image", SHARE_PICTURE.url),
    twitter("image:alt", SHARE_PICTURE.alt),
  ].join("\n    ");
}
