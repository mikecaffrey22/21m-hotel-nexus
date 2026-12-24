/**
 * Makes public/share.jpg, the 1200 x 630 picture a shared link shows, from brand/ice-tower-master.png: the tower in
 * its block of ice on the right, the Hotel's name on the left in the splash screen's lettering. No bitcoin price on it.
 *
 * If the picture changes, change its words in src/pages.js too (SHARE_PICTURE), and give the file a new name: the apps
 * that show it keep the old one for a long time.
 *
 * sharp is not a dependency of this app. Run this with any checkout that has it installed, as for
 * generate-icons.mjs. It needs the Georgia font. For example:
 *
 *   SHARP_FROM=../tripforge/trip-copilot/ node scripts/generate-share-picture.mjs
 *
 * or in PowerShell:
 *
 *   $env:SHARP_FROM='../tripforge/trip-copilot/'; node scripts/generate-share-picture.mjs
 */
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.resolve(root, process.env.SHARP_FROM || '.', 'package.json'))
const sharp = require('sharp')

const W = 1200, H = 630
const ORANGE = '#F7931A'

// The part of the art to use: the flame, the tower and the whole block, with a little black around them
const art = await sharp(path.join(root, 'brand/ice-tower-master.png'))
  .removeAlpha()
  .extract({ left: 150, top: 36, width: 950, height: 1130 })
  .resize({ height: H, kernel: 'lanczos3' })
  .toBuffer({ resolveWithObject: true })

const words = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <g font-family="Georgia" font-weight="bold" font-size="124" fill="#ffffff" letter-spacing="-3">
    <text x="72" y="248">THE 21M</text>
    <text x="72" y="362">HOTEL</text>
  </g>
  <rect x="76" y="410" width="72" height="4" fill="${ORANGE}"/>
  <g font-family="Georgia" font-size="38" fill="${ORANGE}">
    <text x="76" y="476">Short tales from a hotel of</text>
    <text x="76" y="524">21,000,000 floors</text>
  </g>
</svg>`)

await sharp({ create: { width: W, height: H, channels: 3, background: '#000000' } })
  .composite([
    { input: art.data, left: W - art.info.width - 24, top: 0, blend: 'lighten' },
    { input: words, left: 0, top: 0 },
  ])
  .jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true })
  .toFile(path.join(root, 'public/share.jpg'))

console.log('Generated:\n  public/share.jpg')
