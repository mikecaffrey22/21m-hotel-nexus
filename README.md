# The 21M Hotel — Nexus

Transmedia universe hub. React + Vite, ready for Vercel.

## Deploy to Vercel (3 steps)

### 1. Install dependencies
```bash
npm install
```

### 2. Test locally
```bash
npm run dev
```
Open http://localhost:5173

### 3. Deploy
```bash
npx vercel
```
Follow the prompts. That's it. Live URL in 30 seconds.

## The donation address

The bitcoin address in the "Support this project" strip is `BTC_ADDRESS`, near the top of `src/App.jsx`. It is set only there.

## File structure

```
21m-hotel-nexus/
├── public/
│   ├── tales/           ← story PDFs served as downloads
│   └── books/           ← .docx novels, once released (Books is one of the "Coming" things on the front page for now)
├── src/
│   ├── App.jsx          ← The Nexus app
│   ├── tales.js         ← The tales
│   ├── floors.js        ← The guide to the floors
│   ├── glossary.js      ← The words of the Hotel
│   ├── holders.js       ← Who is known to hold bitcoin, for The Hotel Today (updated by hand)
│   ├── pages.js         ← Every page with its own address, and its title and description
│   ├── address.js       ← Keeps the address bar in step with the screen
│   └── main.jsx         ← Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Addresses

Every tale and every floor has its own address, from its `id`: `/tales/ten-candles`, `/floors/gutter`. Add a tale to `src/tales.js` or a floor to `src/floors.js` and it gets one. Don't change an `id` once it's live: links to it would break. A tale read in another language adds the language: `/tales/running?lang=es`.

The other screens are at `/glossary`, `/fire`, `/find-your-floor` and `/hotel-today`. `/hotel` opens `/hotel-today` (`MOVED` in `src/pages.js`). A new page needs a line in `PAGES` there, its screen in `src/App.jsx` and its words in `pageWords.js`.

The build writes an HTML file for each (`dist/tales/ten-candles/index.html`), plus `sitemap.xml`, `robots.txt` and `404.html`, so the host needs no rewrites. `npm run dev` answers at the same addresses.

## Adding new books

Edit the `BOOKS` array in `src/App.jsx`. Add the .docx to `public/books/`. The download link auto-wires from the `file` field.

## Canon Bible version

Each book entry has a `bible` field tracking which version of the World Bible it was written against.
