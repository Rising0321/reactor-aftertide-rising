// Build the static site with Node alone. Keep captures, local builds and tests private.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const modules = []
for (const [dir, types] of [
  ['src', /\.(js|css)$/],
  ['vendor', /\.(js|LICENSE)$/],
  ['assets', /\.(jpg|svg|bin)$/]
]) {
  mkdirSync('dist/' + dir, { recursive: true })
  for (const file of readdirSync(dir).sort()) {
    if (file.startsWith('.') || !types.test(file)) continue
    const path = dir + '/' + file
    copyFileSync(path, 'dist/' + path)
    if (file.endsWith('.js')) modules.push('<link rel="modulepreload" href="' + path + '">')
  }
}
copyFileSync('cover.jpg', 'dist/cover.jpg')
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
const cover = host ? new URL('/cover.jpg', 'https://' + host).href : '/cover.jpg'
// One small, versioned request for the first playable frame. Original maps
// and scans remain independent so a failed HD download never blocks play.
const dataURL = (file, mime) => 'data:' + mime + ';base64,' + readFileSync(file).toString('base64')
const first = {symbol: dataURL('assets/symbol-black.svg', 'image/svg+xml')}
for (const file of readdirSync('web/preview').sort()) {
  if (file.endsWith('.webp')) first[file.slice(0, -5)] = dataURL('web/preview/' + file, 'image/webp')
}
first.quarry = dataURL('web/preview/quarry.bin', 'application/octet-stream')
const payload = JSON.stringify(first)
const hash = createHash('sha256').update(payload).digest('hex').slice(0, 16)
const pack = 'assets/first-light-' + hash + '.json'
writeFileSync('dist/' + pack, payload)
const head = [
  '<link id="first-light" rel="preload" as="fetch" crossorigin href="' + pack + '" data-bytes="' + payload.length + '">',
  '<meta property="og:image" content="' + cover + '">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta name="twitter:card" content="summary_large_image">',
  ...modules
].join('\n')
// Paint a small still of the opening composition before the modules arrive.
const poster = dataURL('web/arrival.webp', 'image/webp')
const style = readFileSync('src/style.css', 'utf8') + ':root{--arrival:url(' + poster + ')}'
const html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="src/style.css">', '<style>' + style + '</style>')
  .replace('</head>', head + '\n</head>')
writeFileSync('dist/index.html', html)
console.log('AFTERTIDE web build ready in dist/')
