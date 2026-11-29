import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { gzipSync } from 'node:zlib'; import { chromium } from 'playwright-core'
const sites = { source: 'sites/static', 'mitosis: together': 'trial-mitosis/site-composition', 'mitosis: separate': 'trial-mitosis/site-options' }
const norm = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/data-v-[0-9a-f]{8}/g, 'data-v'), sort = h => norm(h).replace(/<(\w+)((?: [^<>]*?)?)>/g, (_, t, a) => `<${t} ${(a.match(/[\w-]+(?:="[^"]*")?/g) ?? []).sort().join(' ')}>`).replace(/&quot;/g, '"').replace(/=""/g, '')
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), ref = {}
for (const [n, root] of Object.entries(sites)) {
  const { render } = await import(path.resolve(root, 'dist/server/entry-server.js')), tpl = fs.readFileSync(root + '/dist/client/index.html', 'utf8')
  const s = http.createServer(async (q, r) => { const f = `${root}/dist/client${q.url}`; if (q.url.startsWith('/assets/')) { r.setHeader('content-type', f.endsWith('css') ? 'text/css' : 'text/javascript'); return r.end(fs.readFileSync(f)) } if (q.url === '/favicon.ico') { r.statusCode = 204; return r.end() } r.setHeader('content-type', 'text/html'); r.end(await render(q.url, tpl)) }).listen(0); await new Promise(r => s.on('listening', r))
  for (const u of ['/', '/about', '/contact']) {
    const p = await b.newPage(), files = [], bad = []; p.on('response', async x => /assets/.test(x.url()) && files.push([x.url(), await x.body()])); p.on('console', m => /error|warning/.test(m.type()) && bad.push(m.text())); p.on('pageerror', e => bad.push(String(e)))
    const raw = await (await fetch(`http://localhost:${s.address().port}${u}`)).text()
    await p.goto(`http://localhost:${s.address().port}${u}`); await p.waitForSelector('html[data-mounted]', { state: 'attached' }); await p.waitForLoadState('networkidle')
    const dom = sort(await p.innerHTML('main')), ssr = sort(raw.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1]); ref[u] ??= { dom, ssr }
    const sum = (e, i) => files.filter(f => f[0].endsWith(e)).reduce((a, f) => a + (i ? gzipSync(f[1]).length : f[1].length), 0)
    console.log(n.padEnd(18), u.padEnd(9), 'dom', dom === ref[u].dom, 'ssr', ssr === ref[u].ssr, 'title', JSON.stringify(await p.title()), 'requests', files.length, 'jsGz', sum('.js', 1), 'cssGz', sum('.css', 1), bad.join('|').slice(0, 160))
    if (u === '/contact') { await p.click('.send'); await p.waitForSelector('.ok', { timeout: 3000 }).catch(() => console.log('   click FAILED')); console.log('   click ok', await p.$eval('.ok', e => getComputedStyle(e).color).catch(() => '-')) }
    await p.close()
  } s.close()
}
await b.close()
