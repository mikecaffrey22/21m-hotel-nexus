/**
 * Generates every The 21M Hotel icon from the ChatGPT art in /brand:
 * brand/ice-tower-master.png, an art deco tower sealed in a block of ice, windows glowing orange, a flame on top, on pure black.
 *
 * Makes the iPhone home-screen icon, the web-manifest icons (192, 512 and a
 * maskable 512 for Android), the favicon, and brand/hub-icon.webp for the
 * michaelcaffrey.ai app list (copy it to
 * michaelcaffrey-ai/michaelcaffrey-ai/public/21m-hotel.webp, the name the hub loads).
 *
 * sharp is not a dependency of this app. Run this with any checkout that has
 * it installed, for example:
 *
 *   SHARP_FROM=../tripforge/trip-copilot/ node scripts/generate-icons.mjs
 *
 * or in PowerShell:
 *
 *   $env:SHARP_FROM='../tripforge/trip-copilot/'; node scripts/generate-icons.mjs
 *
 * (SHARP_FROM is the folder whose node_modules holds sharp, relative to this
 * repo's root.)
 */

const CONFIG = {
  master: 'brand/ice-tower-master.png',
  // Pure black backdrop. Light that spills onto it (the flame's glow) is kept as a fading glow.
  backdrop: (r, g, b) => Math.max(r, g, b) < 40,
  erode: 1,
  glow: 70,
  tile: '#080808', // the app's background
  tileFromPhoto: true, // the art is already on black, so the iPhone icon is the photo itself
  tileScale: 0.8,
  maskableScale: 0.6,
  faviconFrom: 'tile', // the pale ice would vanish on a light browser tab, so keep the black square
  hubAir: 0.04, // the block is narrower than tall, so its corners clear the hub's 24% rounding
  out: {
    appleTouch: 'public/apple-touch-icon.png',
    icon192: 'public/icon-192.png',
    icon512: 'public/icon-512.png',
    maskable: 'public/icon-maskable-512.png',
    ico: 'public/favicon.ico',
    favicon96: 'public/favicon.png',
    hub: 'brand/hub-icon.webp',
  },
}

// ─── Everything below is the same for every app; only CONFIG changes ───

import { createRequire } from 'node:module'
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.resolve(root, process.env.SHARP_FROM || '.', 'package.json'))
const sharp = require('sharp')
const at = (f) => path.join(root, f)

/**
 * Cuts the object off its plain backdrop: flood-fill backdrop-coloured pixels
 * from the border (so backdrop-coloured areas inside the object stay), shrink
 * the object by CONFIG.erode px so no backdrop fringe shows, and soften the
 * edge. With CONFIG.glow, dim pixels in the backdrop are kept as a fading glow
 * (for art on black, where light spills into the backdrop).
 * Returns the cut-out as RGBA plus the object's bounding box.
 */
async function cutOut() {
  const { data, info } = await sharp(at(CONFIG.master)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const N = W * H
  const isBackdrop = (i) => CONFIG.backdrop(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])

  const bg = new Uint8Array(N)
  const queue = []
  const seed = (i) => { if (!bg[i] && isBackdrop(i)) { bg[i] = 1; queue.push(i) } }
  for (let x = 0; x < W; x++) { seed(x); seed((H - 1) * W + x) }
  for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1) }
  while (queue.length) {
    const i = queue.pop(), x = i % W, y = (i / W) | 0
    if (x > 0) seed(i - 1)
    if (x < W - 1) seed(i + 1)
    if (y > 0) seed(i - W)
    if (y < H - 1) seed(i + W)
  }

  let solid = new Uint8Array(N)
  for (let i = 0; i < N; i++) solid[i] = bg[i] ? 0 : 1
  for (let pass = 0; pass < CONFIG.erode; pass++) {
    const next = new Uint8Array(solid)
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      if (solid[i] && (!solid[i - 1] || !solid[i + 1] || !solid[i - W] || !solid[i + W])) next[i] = 0
    }
    solid = next
  }

  let minX = W, minY = H, maxX = 0, maxY = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!solid[y * W + x]) continue
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }

  const alpha = new Uint8Array(N)
  const rgb = Buffer.from(data)
  for (let i = 0; i < N; i++) {
    if (solid[i]) { alpha[i] = 255; continue }
    if (!CONFIG.glow) continue
    // Light spilled onto black: keep it as a glow, un-premultiplied so it
    // looks the same over any dark background.
    const m = Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])
    const a = Math.min(1, m / CONFIG.glow)
    if (a <= 0) continue
    alpha[i] = Math.round(a * 255)
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.min(255, Math.round(data[i * 3 + c] / a))
  }

  const mask = await sharp(Buffer.from(alpha), { raw: { width: W, height: H, channels: 1 } }).blur(0.8).png().toBuffer()
  const rgbPng = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer()
  const rgba = await sharp(rgbPng).joinChannel(mask).png().toBuffer()
  return { rgba, box: { minX, minY, maxX, maxY }, W, H }
}

/** The cut-out in a transparent square, the object's longer side filling (1 - 2 × air). */
async function boxed(cut, air, size) {
  const { minX, minY, maxX, maxY } = cut.box
  const w = maxX - minX + 1, h = maxY - minY + 1
  const tight = await sharp(cut.rgba).extract({ left: minX, top: minY, width: w, height: h }).png().toBuffer()
  const inner = Math.round(size * (1 - 2 * air))
  const scaled = await sharp(tight).resize(inner, inner, { fit: 'inside', kernel: 'lanczos3' }).png().toBuffer()
  const m = await sharp(scaled).metadata()
  return sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: scaled, left: Math.round((size - m.width) / 2), top: Math.round((size - m.height) / 2) }])
    .png()
    .toBuffer()
}

/** An opaque square: the photo itself, or the cut-out on CONFIG.tile at `scale`. */
async function tile(cut, size, scale = CONFIG.tileScale) {
  if (CONFIG.tileFromPhoto && scale === CONFIG.tileScale) {
    return sharp(at(CONFIG.master)).removeAlpha().resize(size, size, { kernel: 'lanczos3' }).png().toBuffer()
  }
  const obj = await boxed(cut, (1 - scale) / 2, size)
  return sharp({ create: { width: size, height: size, channels: 3, background: CONFIG.tile } })
    .composite([{ input: obj, left: 0, top: 0 }])
    .removeAlpha()
    .png()
    .toBuffer()
}

/** Multi-size .ico with PNG-encoded entries (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(pngs.length, 4)
  const entries = []
  let offset = 6 + 16 * pngs.length
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16)
    e.writeUInt8(size, 0)
    e.writeUInt8(size, 1)
    e.writeUInt16LE(1, 4)
    e.writeUInt16LE(32, 6)
    e.writeUInt32LE(data.length, 8)
    e.writeUInt32LE(offset, 12)
    offset += data.length
    entries.push(e)
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)])
}

const outputs = []
const save = async (file, buffer) => {
  await mkdir(path.dirname(at(file)), { recursive: true })
  await writeFile(at(file), buffer)
  outputs.push(file)
}
// Quantised palette: much smaller files, no visible difference on this art
const QUANT = { palette: true, quality: 92, effort: 10, dither: 1, compressionLevel: 9 }
const png = (buf) => sharp(buf).png(QUANT).toBuffer()

const cut = await cutOut()
const O = CONFIG.out

await save(O.appleTouch, await png(await tile(cut, 180)))
await save(O.icon192, await png(await tile(cut, 192)))
await save(O.icon512, await png(await tile(cut, 512)))
if (O.maskable) await save(O.maskable, await png(await tile(cut, 512, CONFIG.maskableScale)))

const favicon = (size) => (CONFIG.faviconFrom === 'tile' ? tile(cut, size) : boxed(cut, 0.02, size))
if (O.ico) await save(O.ico, ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await favicon(size) })))))
if (O.favicon96) await save(O.favicon96, await sharp(await favicon(96)).png({ compressionLevel: 9 }).toBuffer())

await save(O.hub, await sharp(await boxed(cut, CONFIG.hubAir, 144)).webp({ quality: 90, alphaQuality: 100 }).toBuffer())

console.log('Generated:\n  ' + outputs.join('\n  '))
