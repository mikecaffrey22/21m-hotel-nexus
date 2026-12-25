// Makes the PDFs of Soil and Sterling from the words in src/tales.js, with the tags a screen reader needs: the
// language, the title, headings and paragraphs. The page is laid out as their first PDFs were (letter size, 11 point
// Times on 18). The other tales' PDFs came from a browser and have their tags already.
//
//   node scripts/generate-tale-pdfs.mjs          needs Chrome; set CHROME if it isn't in the usual place
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { TALES_DATA } from '../src/tales.js'

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const FILES = ['Soil.pdf', 'Sterling.pdf']

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const mark = '<div class="mark" aria-hidden="true">— ₿ —</div>'
// A short line stands on its own, without the indent
const para = (p) => (p === '---' ? mark : `<p${p.length < 60 ? ' class="short"' : ''}>${esc(p)}</p>`)

const page = (tale) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(tale.title)}: a tale from The 21M Hotel</title>
<style>
  @page { size: 8.5in 11in; margin: 84pt 78pt; }
  body { margin: 0; font: 11pt/18pt "Times New Roman", Times, serif; color: #1a1a1a; }
  h1 { margin: 24pt 0 6pt; font-size: 28pt; line-height: 34pt; text-align: center; color: #b85f00; text-transform: uppercase; }
  .sub { margin: 14pt 0 34pt; text-align: center; text-indent: 0; font-style: italic; color: #444; }
  p { margin: 0 0 10pt; text-indent: 24pt; orphans: 2; widows: 2; }
  .short { text-indent: 0; }
  .mark { margin: 14pt 0; text-align: center; color: #c4841a; break-after: avoid; }
  .floor { margin: 24pt 0 0; text-align: center; text-indent: 0; font-size: 9pt; color: #555; text-transform: uppercase; }
</style>
</head>
<body>
<h1>${esc(tale.title)}</h1>
${mark}
<p class="sub">${esc(tale.subtitle)}</p>
${tale.content.map(para).join('\n')}
${mark}
<p class="floor">${esc(tale.floor)}</p>
</body>
</html>`

const work = mkdtempSync(join(tmpdir(), 'tale-pdfs-'))
try {
  for (const file of FILES) {
    const tale = TALES_DATA.find((t) => t.file === file)
    const html = join(work, file.replace('.pdf', '.html'))
    writeFileSync(html, page(tale))
    execFileSync(CHROME, ['--headless=new', `--user-data-dir=${join(work, 'profile')}`, '--no-pdf-header-footer',
      '--export-tagged-pdf', `--print-to-pdf=${resolve('public/tales', file)}`, pathToFileURL(html).href], { stdio: 'ignore' })
    console.log(`public/tales/${file}`)
  }
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 })
}
