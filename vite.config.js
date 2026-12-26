import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { withWords } from './mcWords.js'
import { pageWords } from './pageWords.js'
import { HOME, MOVED, PAGES, SITE, headTags, pageAt } from './src/pages.js'

const HEAD = '<!-- page head -->'

// Every page (src/pages.js) has its own address. The host serves files, so the build writes one HTML file per page:
// the same app, with that page's own <head> and its words (pageWords.js). Also a 404 page, which is the app too and opens the nearest page, and a
// site map for search engines (the front door has no links for them to follow).
function pageFiles() {
  return {
    name: 'page-files',
    enforce: 'post',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { originalUrl }) {
        if (!html.includes(HEAD)) throw new Error(`index.html has lost its "${HEAD}" comment`)
        const page = originalUrl ? pageAt(originalUrl.split(/[?#]/)[0]) : HOME
        return html.replace(HEAD, () => headTags(page))
      },
    },
    generateBundle(_, bundle) {
      const home = String(bundle['index.html'].source)
      const write = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
      const withHead = (head) => {
        if (!home.includes(headTags(HOME))) throw new Error('The build changed the page head: see vite.config.js')
        return home.replace(headTags(HOME), () => head)
      }
      const wordsAndHead = (page) => withWords(withHead(headTags(page)), '21mhotel', pageWords(page))
      for (const page of PAGES) {
        if (page === HOME) bundle['index.html'].source = wordsAndHead(page)
        else write(`${page.path.slice(1)}/index.html`, wordsAndHead(page))
      }
      // The page it opens, whose <head> says where it really is. The app then puts that in the address bar.
      for (const path of Object.keys(MOVED)) write(`${path.slice(1)}/index.html`, wordsAndHead(pageAt(path)))
      write('404.html', withHead(`<title>${HOME.title}</title>\n    <meta name="robots" content="noindex" />`))
      write('sitemap.xml', [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...PAGES.map((page) => `  <url><loc>${SITE}${page.path}</loc></url>`),
        '</urlset>',
        '',
      ].join('\n'))
      write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
    },
  }
}

export default defineConfig({
  plugins: [react(), pageFiles()],
})
