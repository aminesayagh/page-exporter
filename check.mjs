// Builds fixture and export for production, then compares SSR HTML, hydrated DOM,
// interactions and cold-load assets in real Chrome.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'
import { chromium } from 'playwright-core'

const ROUTES = ['/', '/contact', '/empty', '/shoes']
const norm = h => h.replace(/<!--[\s\S]*?-->/g, '')   // v-for fragment markers differ by design
const servers = {}
async function start(name) {
  const root = path.resolve(name), opt = { root, configFile: path.join(root, 'vite.config.ts'), logLevel: 'error' }
  // Vue strips mismatch details in production; keep them so hydration errors are visible.
  const define = { __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true' }
  await build({ ...opt, define, build: { outDir: 'dist/client', emptyOutDir: true, manifest: true } })
  await build({ ...opt, define, build: { ssr: 'src/entry-server.ts', outDir: 'dist/server', emptyOutDir: true } })
  const { render } = await import(path.join(root, 'dist/server/entry-server.js'))
  const tpl = fs.readFileSync(path.join(root, 'dist/client/index.html'), 'utf8')
  const server = http.createServer(async (q, r) => {
    const f = path.join(root, 'dist/client', q.url.split('?')[0])
    if (q.url.startsWith('/assets/') && fs.existsSync(f)) { r.setHeader('content-type', f.endsWith('.css') ? 'text/css' : 'text/javascript'); return r.end(fs.readFileSync(f)) }
    if (q.url === '/favicon.ico') { r.statusCode = 204; return r.end() }
    const { html, state } = await render(q.url)
    r.setHeader('content-type', 'text/html')
    r.end(tpl.replace('<!--app-->', () => html).replace('</head>', () => `<script>window.__STATE__=${JSON.stringify(state).replace(/</g, '\\u003c')}</script></head>`))
  }).listen(0)
  await new Promise(r => server.on('listening', r))
  servers[name] = { url: `http://localhost:${server.address().port}`, render, server }
}
for (const n of ['fixture', 'out']) await start(n)
assert.ok(!fs.existsSync('out/src/stores/config.ts'))

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const rows = [], data = {}
for (const n of ['fixture', 'out']) for (const r of ROUTES) {
  const page = await browser.newPage(), files = [], problems = []
  page.on('response', async x => { const m = x.url().match(/assets\/(.+)$/); if (m) files.push([m[1], await x.body()]) })
  page.on('console', m => /error|warning/.test(m.type()) && problems.push(m.text())); page.on('pageerror', e => problems.push(String(e)))
  await page.goto(servers[n].url + r); await page.waitForSelector('html[data-mounted]', { state: 'attached' }); await page.waitForLoadState('networkidle') 
  const ssr = (await servers[n].render(r)).html
  const cold = [...files]
  const kb = ext => cold.filter(f => f[0].endsWith(ext)).reduce((a, f) => [a[0] + f[1].length, a[1] + gzipSync(f[1]).length], [0, 0])
  const dom = norm(await page.innerHTML('#app'))
  const colors = await page.$$eval('#app h1, .reviews, .news', e => e.map(x => [getComputedStyle(x).color, getComputedStyle(x).borderTopColor]))
  const after = {}
  if (r === '/contact') { await page.click('form button'); await page.waitForSelector('.ok'); await page.waitForTimeout(300); after.color = await page.$eval('.ok', e => getComputedStyle(e).color); await page.fill('input[name=email]', 'x'); await page.evaluate(() => document.querySelector('#app').__vue_app__.config.globalProperties.$router.push('/contact?tab=1')); await page.waitForTimeout(300); after.inputAfterQueryChange = await page.inputValue('input[name=email]'); after.newFiles = files.slice(cold.length).map(f => f[0].replace(/-[^.]{8}\./, '.')).sort() }
  if (r === '/shoes') {
    await page.click('.toggle')
    await page.evaluate(() => document.querySelector('#app').__vue_app__.config.globalProperties.$router.push('/hats')); await page.waitForFunction(() => document.body.innerText.includes('hats'))
    after.h1 = await page.innerText('h1'); after.toggle = await page.innerText('.toggle'); await page.waitForTimeout(200); after.loaded = await page.innerText('.loaded')
  }
  data[n + r] = { ssr: norm(ssr), dom, colors, after, problems }
  const js = kb('.js'), css = kb('.css')
  rows.push({ app: n, route: r, requests: cold.length, jsRaw: js[0], jsGz: js[1], cssRaw: css[0], cssGz: css[1], unrelated: cold.some(f => /Unused/.test(f[0])) })
  data[n + r].names = cold.map(f => f[0]); await page.close()
}
await browser.close(); Object.values(servers).forEach(s => s.server.close())
console.table(rows)
const key = process.argv.includes('-v')
for (const r of ROUTES) {
  const a = data['fixture' + r], b = data['out' + r]
  if (key) console.log(r, JSON.stringify({ a, b }, null, 1))
  for (const k of ['ssr', 'dom', 'colors', 'after', 'problems']) {
    try { assert.deepEqual(b[k], a[k]); console.log('same ', r, k) } catch { console.log('DIFF ', r, k, '\n  source:', JSON.stringify(a[k]), '\n  export:', JSON.stringify(b[k])) }
  }
}

const exported = data['out/contact'].ssr
assert.ok(exported.indexOf('Contact us') < exported.indexOf('<form'))
