// node validate.mjs <site>   Export, build both versions, check every case in Chrome.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright-core'

const which = process.argv[2], SRC = `sites/${which}`, OUT = `sites/${which}-export`, complex = which === 'complex'
const apiLog = []
const api = http.createServer((q, r) => {
  apiLog.push(`${q.headers['user-agent']?.includes('Chrome') ? 'client' : 'server'} ${q.url}`)
  r.setHeader('content-type', 'application/json'); r.setHeader('access-control-allow-origin', '*')
  const id = q.url.split('/').pop()
  r.end(JSON.stringify(q.url === '/api/layout' ? [{ id: 'RichText', text: 'From API' }] : { name: `Product ${id}`, price: id.length }))
}).listen(0); await new Promise(r => api.on('listening', r))
const API = `http://localhost:${api.address().port}`
globalThis.__API_BASE__ = API
const { spawn } = await import('node:child_process')
// async on purpose: --snapshot makes the exporter call the API server living in this process
const exporter = (args, env = {}) => new Promise(res => { const c = spawn('node', ['exporter.mjs', ...args], { env: { ...process.env, API_BASE: API, ...env } }); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => res({ code, o })) })
const results = []
const test = async (id, name, fn) => { try { await fn(); results.push([id, name, 'PASS', '']) } catch (e) { results.push([id, name, 'FAIL', String(e.message).split('\n').slice(0, 12).join(' | ').slice(0, 420)]) } }

const exp = await exporter([SRC, OUT, '--force', ...(complex ? ['--snapshot=live'] : [])])
assert.equal(exp.code, 0, exp.o)
const apps = {}
for (const root of [SRC, OUT]) {
  execFileSync('npm', ['run', '-s', 'build', '--', '--logLevel', 'error'], { cwd: root })
  const { render } = await import(path.resolve(root, 'dist/server/entry-server.js'))
  const tpl = fs.readFileSync(`${root}/dist/client/index.html`, 'utf8')
  const sess = q => ({ role: 'guest', locale: 'en', ab: /ab=b/.test(q.headers.cookie ?? '') ? 'b' : 'a' })
  const server = http.createServer(async (q, r) => {
    const f = `${root}/dist/client${q.url.split('?')[0]}`
    if (q.url.startsWith('/assets/') && fs.existsSync(f)) { r.setHeader('content-type', f.endsWith('.css') ? 'text/css' : 'text/javascript'); return r.end(fs.readFileSync(f)) }
    if (q.url === '/favicon.ico') { r.statusCode = 204; return r.end() }
    r.setHeader('content-type', 'text/html')
    try { r.end((await render(q.url, tpl, complex ? sess(q) : undefined)).replace('<head>', `<head><script>globalThis.__API_BASE__='${API}'</script>`)) } catch (e) { r.statusCode = 500; r.end(String(e.stack)) }
  }).listen(0); await new Promise(r => server.on('listening', r))
  apps[root] = { url: `http://localhost:${server.address().port}`, server }
}
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const norm = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/data-v-[0-9a-f]{8}/g, 'data-v')
const mainOf = h => norm(h.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? 'NO MAIN ' + h.slice(0, 300))
// Opens a URL on one version; returns everything we compare.
async function visit(root, url, { cookie, width = 1200, act } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, extraHTTPHeaders: cookie ? { cookie } : {} }), page = await ctx.newPage()
  const files = [], problems = []; apiLog.length = 0
  page.on('response', async x => { const m = x.url().match(/assets\/(.+)$/); if (m) files.push([m[1], await x.body().catch(() => Buffer.alloc(0))]) })
  page.on('console', m => /error|warning/.test(m.type()) && problems.push(m.text())); page.on('pageerror', e => problems.push(String(e)))
  const raw = await (await fetch(apps[root].url + url, { headers: cookie ? { cookie } : {} })).text()
  apiLog.length = 0
  await page.goto(apps[root].url + url); await page.waitForSelector('html[data-mounted]', { state: 'attached', timeout: 5000 }); await page.waitForLoadState('networkidle')
  const r = { ssr: mainOf(raw), dom: norm(await page.innerHTML('main')), title: await page.title(), ssrTitle: raw.match(/<title>(.*?)<\/title>/)?.[1], desc: await page.$eval('meta[name=description]', e => e.content).catch(() => null), problems, api: [...apiLog], cold: files.map(f => [f[0], f[1].length, gzipSync(f[1]).length]) }
  const go = async u => { await page.evaluate(x => document.querySelector('#app').__vue_app__.config.globalProperties.$router.push(x), u); await page.waitForTimeout(300); return norm(await page.innerHTML('main')) }
  if (act) r.act = await act(page, go, () => files.length)
  r.files = files.map(f => f[0]); await ctx.close(); return r
}
const dq = h => h.replace(/&quot;/g, '"').replace(/=""/g, '')   // serialisation only: same characters, written differently
const text = h => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
// Same on source and export, and equal to what we expect.
async function both(url, expect, o) {
  const a = await visit(SRC, url, o), b = await visit(OUT, url, o)
  for (const [n, r] of [['source', a], ['export', b]]) if (expect !== undefined) assert.match(text(r.dom), expect, `${n} text`)
  for (const k of ['ssr', 'dom', 'title', 'ssrTitle', 'desc', 'problems', 'api', 'act']) assert.deepEqual(b[k], a[k], `${url} differs: ${k}\nsource ${JSON.stringify(a[k])}\nexport ${JSON.stringify(b[k])}`)
  return { a, b }
}
const read = f => fs.readFileSync(`${OUT}/${f}`, 'utf8'), has = f => fs.existsSync(`${OUT}/${f}`)
const tags = (f, re) => (read(f).match(re) ?? []).length

await test(1, 'static page', async () => { await both('/contact', /Contact us \(1\).*Send/); const c = read('src/pages/contact.vue'); assert.ok(c.indexOf('<Hero') < c.indexOf('<ContactForm')) })
await test(2, 'empty page', async () => { const { b } = await both('/empty', /^$/); assert.deepEqual(b.problems, []) })
await test(17, 'same section twice', async () => { await both('/', /First block.*Second block/); assert.equal(tags('src/pages/index.vue', /<RichText /g), 2); assert.equal(tags('src/pages/index.vue', /import\('@\/components\/sections\/RichText/g), 1) })
await test(18, 'section shared by pages', async () => { for (const p of ['index', 'contact']) assert.match(read(`src/pages/${p}.vue`), /sections\/Hero\.vue/); assert.equal(fs.readdirSync(`${OUT}/dist/client/assets`).filter(f => /^Hero-.*js$/.test(f)).length, 1) })
await test(19, 'simple and nested props', async () => { await both('/', /Say "hi" &amp; &lt;welcome&gt;|Say "hi" & <welcome>/); const { b } = await both('/contact'); assert.match(b.dom, /name="email" data-required="true"/) })
await test(22, 'default category', async () => { assert.match(read('src/pages/about.vue'), /components\/sections\/RichText/) })
await test(25, 'custom wrapper', async () => { const { b } = await both('/about', /About us/); assert.match(b.dom, /<div class="narrow"><p/) })
await test(26, 'loads more on click', async () => {
  const { b } = await both('/contact', undefined, { act: async (p, go, n) => { const before = n(); await p.click('.send'); await p.waitForSelector('.ok'); await p.waitForTimeout(200); return { more: n() > before, color: await p.$eval('.ok', e => getComputedStyle(e).color) } } })
  assert.deepEqual(b.act, { more: true, color: 'rgb(0, 128, 0)' }); assert.ok(!b.cold.some(f => /Success/.test(f[0]))) })
await test(28, 'fixed SEO', async () => { const { b } = await both('/'); assert.equal(b.title, 'Home'); assert.equal(b.ssrTitle, 'Home'); assert.equal(b.desc, 'Welcome to the shop') })
await test(30, 'server rendering, hydration', async () => { for (const u of ['/', '/about', '/contact', '/empty']) { const { a, b } = await both(u); assert.equal(dq(b.ssr), dq(b.dom)); assert.deepEqual(a.problems, []); assert.deepEqual(b.problems, []) } })
await test(31, 'theme and styles', async () => {
  const st = p => p.evaluate(() => ['.site-header a', '.hero'].map(s => getComputedStyle(document.querySelector(s)).color))
  const { b } = await both('/', undefined, { act: st }); assert.deepEqual(b.act, ['rgb(20, 60, 120)', 'rgb(1, 2, 3)']) })
await test(32, 'shell kept, config gone', async () => { const { b } = await both('/'); for (const f of ['src/config', 'src/stores/config.ts', 'src/renderer']) assert.ok(!has(f), f); const all = fs.readdirSync(`${OUT}/src`, { recursive: true }).filter(f => /\.(vue|ts)$/.test(f)).map(f => read('src/' + f)).join(); assert.doesNotMatch(all, /useConfigStore|getPageComponents|config\/pages/); assert.ok(b.dom) })
await test(23, 'missing section: clear error', async () => {
  fs.cpSync(SRC, '.bad', { recursive: true, filter: f => !/dist|node_modules/.test(f) }); const pf = '.bad/src/config/pages.ts'
  fs.writeFileSync(pf, fs.readFileSync(pf, 'utf8').replace("id: 'ContactForm'", "id: 'Nope'"))
  const r = await exporter(['.bad', '.bad-out']); fs.rmSync('.bad', { recursive: true }); assert.equal(r.code, 1); assert.match(r.o, /page "contact": section "Nope" not found/); assert.ok(!fs.existsSync('.bad-out')) })

if (complex) {
  await test(3, 'one variable, one layout', async () => { const { b } = await both('/product/p1', /Product p1 2 EUR/, { act: (p, go) => go('/product/p22') }); assert.match(text(b.act), /Product p22 3 EUR/); assert.ok(has('src/pages/product/[id].vue')) })
  await test(4, 'one variable, several layouts', async () => { await both('/lamp', /Product lamp/); const { b } = await both('/shoes', /Category/, { act: (p, go) => go('/lamp') }); assert.match(text(b.act), /Product lamp/); assert.ok(has('src/layouts/entity.product.vue') && has('src/layouts/entity.category.vue')); assert.match(read('src/pages/[id].vue'), /v-if/) })
  await test(5, 'special id', async () => { await both('/black-friday', /Black Friday \(99\)/); assert.ok(has('src/pages/black-friday.vue')) })
  await test(6, 'several variables, one layout', async () => { const { b } = await both('/c/lamps/p1', /lamps Product p1 2 USD/, { act: (p, go) => go('/c/beds/p9') }); assert.match(text(b.act), /beds Product p9/) })
  await test(7, 'several variables, several layouts', async () => {
    await both('/i/en/lamp', /Product lamp 4 USD/); await both('/i/fr/lamp', /Product lamp 4 EUR Livraison/); await both('/i/en/shoes', /List/); await both('/i/fr/hats', /List/); await both('/i/xx/lamp', /^$/)
    assert.equal(fs.readdirSync(`${OUT}/src/layouts`).filter(f => f.startsWith('intl.')).length, 3) })
  await test(8, 'variable depth, optional part', async () => { await both('/docs/a/b/c', /a\/b\/c/); await both('/blog/4', /4/); await both('/blog', undefined) })
  await test(9, 'query stays live', async () => { const { b } = await both('/search?sort=price', /by price/, { act: (p, go) => go('/search?sort=name') }); assert.match(text(b.act), /by name/); await both('/search', /by default/) })
  await test(10, 'nested pages', async () => { await both('/account', /Account menu Account home/); const { b } = await both('/account/orders', /Account menu Orders/); assert.equal((b.dom.match(/Account menu/g) ?? []).length, 1); assert.match(read('src/pages/account.vue'), /<RouterView/) })
  await test(11, 'redirect, alias, 404', async () => { await both('/old', /About us/); await both('/about-us', /About us/); await both('/nope/x/y', /Page not found/); await both('/c', undefined); await both('/product', undefined) })
  await test(12, 'language', async () => { const { b } = await both('/hello', /Hello/, { act: async p => { await p.click('.lang'); await p.waitForTimeout(300); return norm(await p.innerHTML('main')) } }); assert.match(text(b.act), /Bonjour FR/) })
  await test(13, 'role', async () => { const { b } = await both('/dashboard', /Please log in/, { act: async (p, go, n) => { const x = n(); await p.click('.login'); await p.waitForTimeout(300); return norm(await p.innerHTML('main')) } }); assert.match(text(b.act), /Admin \(7\)/); assert.match(read('src/pages/dashboard.vue'), /v-if/) })
  await test(14, 'mobile or desktop', async () => { await both('/device', /Desktop/); await both('/device', /Mobile/, { width: 400 }) })
  await test(15, 'A/B test', async () => { await both('/test', /^A$/); await both('/test', /^B$/, { cookie: 'ab=b' }) })
  await test(16, 'layout from an API', async () => { const r = await exporter([SRC, '.no-snap']); assert.equal(r.code, 1); assert.match(r.o, /page "live": its layout comes from an API/); assert.ok(!fs.existsSync('.no-snap')); const b = await visit(OUT, '/live'); assert.match(text(b.dom), /From API/); assert.deepEqual(b.api, []) })
  await test(20, 'live props', async () => { assert.match(read('src/pages/product/[id].vue'), /:productId="route\.params\.id"/) })
  await test(21, 'function or component prop', async () => {
    await both('/widgets', /1\.00 EUR new 2\.50 EUR new/); assert.match(read('src/pages/widgets.vue'), /import \{ formatPrice, Badge \} from '@\/lib\/widgets'/)
    fs.cpSync(SRC, '.bad', { recursive: true, filter: f => !/dist|node_modules/.test(f) }); const pf = '.bad/src/config/pages.ts'
    fs.writeFileSync(pf, fs.readFileSync(pf, 'utf8').replace("gap: 4", "gap: () => 4")); const r = await exporter(['.bad', '.bad-out', '--snapshot=live']); fs.rmSync('.bad', { recursive: true }); assert.equal(r.code, 1); assert.match(r.o, /widgets\.TwoColumns\.gap: a function is not exportable/) })
  await test(24, 'section containing sections', async () => { const { b } = await both('/widgets', /left right \(5\)/); assert.match(b.dom, /class="cols"[^>]*><p/); assert.match(read('src/pages/widgets.vue'), /<TwoColumns[^>]*>\s+<RichText[^>]*\/>\s+<Hero[^>]*\/>\s+<\/TwoColumns>/) })
  await test(27, 'data loading', async () => { const { b } = await both('/product/p7', undefined, { act: async (p, go) => { apiLog.length = 0; await go('/product/p8'); return [...apiLog] } }); assert.deepEqual(b.api, ['server /api/products/p7']); assert.deepEqual(b.act, ['client /api/products/p8']) })
  await test(29, 'SEO from data', async () => { const { b } = await both('/product/p1', undefined, { act: async (p, go) => { await go('/product/p22'); return p.title() } }); assert.equal(b.act, 'Product p22'); assert.equal(b.ssrTitle, 'Product p1') })
  await test('30+', 'SSR/hydration on complex pages', async () => { for (const u of ['/product/p1', '/lamp', '/shoes', '/i/fr/lamp', '/account/orders', '/dashboard', '/widgets', '/test']) { const { b } = await both(u); assert.deepEqual(b.problems, []); assert.equal(dq(b.ssr), dq(b.dom)) } })
}
const sizes = []
for (const u of complex ? ['/', '/contact', '/product/p1', '/shoes', '/widgets'] : ['/', '/contact']) for (const root of [SRC, OUT]) {
  const v = await visit(root, u), sum = (e, i) => v.cold.filter(f => f[0].endsWith(e)).reduce((a, f) => a + f[i], 0)
  sizes.push({ url: u, app: root === SRC ? 'source' : 'export', requests: v.cold.length, jsGz: sum('.js', 2), cssGz: sum('.css', 2), bigGallery: v.cold.some(f => /BigGallery/.test(f[0])) })
}
await browser.close(); api.close(); Object.values(apps).forEach(a => a.server.close())
for (const r of results.sort((x, y) => parseInt(x[0]) - parseInt(y[0]))) console.log(`${r[2]}  ${String(r[0]).padStart(3)}  ${r[1]}${r[3] ? '\n        ' + r[3] : ''}`)
console.table(sizes)
console.log(`${results.filter(r => r[2] === 'PASS').length}/${results.length} passed`)
process.exit(results.every(r => r[2] === 'PASS') ? 0 : 1)
