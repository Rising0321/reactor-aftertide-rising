// Build the static site with Node alone. Keep captures, local builds and tests private.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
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
const head = [
  '<meta property="og:image" content="' + cover + '">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta name="twitter:card" content="summary_large_image">',
  ...modules
].join('\n')
const html = readFileSync('index.html', 'utf8').replace('</head>', head + '\n</head>')
writeFileSync('dist/index.html', html)
console.log('AFTERTIDE web build ready in dist/')
