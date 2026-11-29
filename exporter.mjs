// node exporter.mjs <site> <out> [--force] [--snapshot=<page name>]
// Writes one editable .vue page per route. vue-router/vite then makes the routes and Vite the bundles.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'
import { parseModule, generateCode } from 'magicast'
import { addVitePlugin } from 'magicast/helpers'
import { parse, compileScript } from 'vue/compiler-sfc'

const args = process.argv.slice(2)
const [src, out] = args.filter(a => !a.startsWith('--')).map(p => path.resolve(p))
const snapshots = args.filter(a => a.startsWith('--snapshot=')).map(a => a.split('=')[1])
const fail = m => { throw new Error(m) }
if (!src || !out || (out + path.sep).startsWith(src + path.sep) || (src + path.sep).startsWith(out + path.sep)) fail('out must be separate from the site')
if (fs.existsSync(out) && fs.readdirSync(out).length && !args.includes('--force')) fail(`${out} is not empty; pass --force to replace it (hand edits would be lost)`)

const vite = await createServer({ root: src, configFile: path.join(src, 'vite.config.ts'), server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
try {
  if (process.env.API_BASE) globalThis.__API_BASE__ = process.env.API_BASE
  const { pages } = await vite.ssrLoadModule('/src/config/pages.ts')
  const files = {}
  for (const p of pages) await emitPage(p, '', files)

  // Nothing is written until every page was generated and compiled.
  for (const [f, code] of Object.entries(files)) {
    const { descriptor, errors } = parse(code, { filename: f })
    if (errors.length) fail(`${f}: ${errors[0].message}`)
    compileScript(descriptor, { id: f, inlineTemplate: true })
  }
  const inRenderer = /^src[/\\](renderer|config|stores[/\\]config\.ts$)/
  fs.rmSync(out, { recursive: true, force: true })
  fs.cpSync(src, out, { recursive: true, filter: f => {
    const r = path.relative(src, f)
    return !/(^|[/\\])(node_modules|dist|\.git)([/\\]|$)/.test(r) && !inRenderer.test(r)
  } })
  for (const [f, code] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true })
    fs.writeFileSync(path.join(out, f), code)
  }
  fs.writeFileSync(path.join(out, 'src/router/routes.ts'),
    "import { routes as pageRoutes } from 'vue-router/auto-routes'\nimport { redirects } from './redirects'\n\nexport const routes = [...redirects, ...pageRoutes]\n")
  const cfgFile = path.join(out, 'vite.config.ts'), mod = parseModule(fs.readFileSync(cfgFile, 'utf8'))
  addVitePlugin(mod, { from: 'vue-router/vite', constructor: 'VueRouter', index: 0 })
  fs.writeFileSync(cfgFile, generateCode(mod).code)
  console.log(Object.keys(files).join('\n'))
} finally { await vite.close() }

// '/a/:x' -> 'a/[x].vue', following Vue Router's file conventions
function fileOf(full, isParent, hasIndexSibling) {
  const seg = s => {
    const m = s.match(/^:(\w+)(\(\.\*\))?([?+*])?$/)
    if (!m) { if (s.includes(':') || s.includes('(')) fail(`path segment "${s}" has no file convention and needs explicit handling`); return s }
    if (m[2]) return `[...${m[1]}]`
    return { undefined: `[${m[1]}]`, '?': `[[${m[1]}]]`, '+': `[${m[1]}]+`, '*': `[[${m[1]}]]+` }[m[3]]
  }
  const parts = full.split('/').filter(Boolean).map(seg)
  if (!parts.length || hasIndexSibling) parts.push('index')
  return parts.join('/')
}

async function emitPage(p, parentPath, files) {
  const full = p.path.startsWith('/') ? p.path : `${parentPath}/${p.path}`
  const name = fileOf(full, !!p.children, parentPath && p.path === '')
  const file = `src/pages/${name}.vue`
  if (files[file]) fail(`two pages map to ${file}`)
  let sections = p.sections
  if (typeof sections === 'function') {
    if (!snapshots.includes(p.name)) fail(`page "${p.name}": its layout comes from an API; pass --snapshot=${p.name} to freeze it as it is now`)
    sections = await sections()
  }
  const s = scope(p.name)
  if (p.children) { s.after = '<RouterView />' } else {
    const opts = [`name: ${q(p.name)}`]
    if (p.alias?.length) opts.push(`alias: [${p.alias.map(q).join(', ')}]`)
    s.head.push(`definePage({ ${opts.join(', ')} })`)
  }
  let body
  if (p.variants) {
    // One file per distinct layout; identical layouts share it.
    const v = s.value(p.variants.by), groups = new Map()
    for (const [k, layout] of Object.entries(p.variants.layouts)) {
      const id = JSON.stringify(layout, (_, x) => typeof x === 'function' ? fail(`page "${p.name}": a function is not exportable; use { $import, from }`) : x)
      groups.has(id) ? groups.get(id).keys.push(k) : groups.set(id, { keys: [k], layout })
    }
    body = [...groups.values()].map((g, i) => {
      const lf = `src/layouts/${p.name}.${g.keys[0]}.vue`, ls = scope(`${p.name}.${g.keys[0]}`)
      files[lf] = ls.render(ls.tags(g.layout))
      const tag = s.async(`@/layouts/${p.name}.${g.keys[0]}.vue`, pascal(g.keys[0]) + 'Layout')
      return `<${tag} v-${i ? 'else-if' : 'if'}="${g.keys.map(k => `${v} === '${k}'`).join(' || ')}" />`
    })
  } else body = s.tags(sections ?? [])
  if (p.seo) s.seo(p.seo)
  files[file] = s.render(body)
  for (const c of p.children ?? []) await emitPage(c, full, files)
}

function q(s) { return `'${JSON.stringify(s).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'")}'` }
function pascal(s) { const r = s.replace(/(^|[^A-Za-z0-9]+)([A-Za-z0-9])/g, (_, __, c) => c.toUpperCase()); return /^[A-Z]/.test(r) ? r : 'V' + r }

// Collects the script parts of one .vue file while its template is generated.
function scope(where) {
  const imports = new Map(), head = [], decl = new Map(), names = new Set(['route'])
  const add = (from, n) => { if (!imports.has(from)) imports.set(from, new Set()); imports.get(from).add(n) }
  const unique = n => { let x = n, i = 2; while (names.has(x)) x = n + i++; names.add(x); return x }
  const route = () => { add('vue-router', 'useRoute'); decl.set('route', 'const route = useRoute()'); return 'route' }
  const s = {
    head, after: '',
    async(file, want) {
      if (decl.has(file)) return decl.get(file).name
      add('vue', 'defineAsyncComponent')
      const name = unique(want)
      decl.set(file, { name, code: `const ${name} = defineAsyncComponent(() => import('${file}'))` })
      return name
    },
    value(v, at = where) {                               // a live value -> expression
      if (v.$route) { if (!/^[\w.]+$/.test(v.$route)) fail(`${at}: bad route value`); return `${route()}.${v.$route}` }
      if (v.$import) { add(v.from, v.$import); names.add(v.$import); return v.$import }
      const key = `use:${v.$use}:${v.from}`
      if (!decl.has(key)) { add(v.from, v.$use); const n = unique(v.$use.replace(/^use(.)/, (_, c) => c.toLowerCase())); decl.set(key, { name: n, code: `const ${n} = ${v.$use}()` }) }
      return decl.get(key).name
    },
    js(v, at) {                                          // any prop value -> expression
      if (v === null || typeof v === 'boolean' || Number.isFinite(v)) return String(v)
      if (typeof v === 'string') return q(v)
      if (Array.isArray(v)) return `[${v.map((x, i) => s.js(x, `${at}[${i}]`)).join(', ')}]`
      if (typeof v === 'object') return isLive(v) ? s.value(v, at) : `{ ${Object.entries(v).map(([k, x]) => `${/^\w+$/.test(k) ? k : q(k)}: ${s.js(x, `${at}.${k}`)}`).join(', ')} }`
      fail(`${at}: a ${typeof v} is not exportable; use { $import, from }`)
    },
    tags(sections, wrap = true) {
      return sections.flatMap(({ wrapper, children, ...item }) => {
        const rel = `components/${item.category ?? 'sections'}/${item.id}.vue`
        if (!fs.existsSync(path.join(src, 'src', rel))) fail(`page "${where}": section "${item.id}" not found (src/${rel})`)
        const tag = s.async('@/' + rel, pascal(item.id)), attrs = []
        for (const [k, v] of Object.entries(item)) {
          if (v === undefined) continue
          if (!/^[a-zA-Z][\w-]*$/.test(k) || /^(key|ref|ref_for|ref_key|is|slot|on[A-Z].*|v-.*)$/.test(k)) fail(`page "${where}": prop "${k}" of ${item.id} is reserved by Vue`)
          if (typeof v === 'string') attrs.push(`${k}="${esc(v)}"`)
          else if (v !== null && typeof v === 'object' && !isLive(v)) {
            const n = unique(tag[0].toLowerCase() + tag.slice(1) + pascal(k))
            decl.set('const:' + n, { name: n, code: `const ${n} = ${s.js(v, `${where}.${item.id}.${k}`)}` })
            attrs.push(`:${k}="${n}"`)
          } else attrs.push(`:${k}="${esc(s.js(v, `${where}.${item.id}.${k}`))}"`)
        }
        const open = `<${[tag, ...attrs].join(' ')}`
        const self = children ? [`${open}>`, ...s.tags(children, false).map(l => '  ' + l), `</${tag}>`] : [`${open} />`]
        if (!wrap) return self
        const w = wrapper?.tag ?? 'section', cls = wrapper ? wrapper.class : 'component'
        return [`<${w}${cls ? ` class="${esc(cls)}"` : ''}>`, ...self.map(l => '  ' + l), `</${w}>`]
      })
    },
    seo({ title, description }) {
      add('@unhead/vue', 'useHead')
      const v = x => typeof x === 'string' ? q(x) : x.$route ? `() => ${s.value(x)}` : s.value(x)
      const parts = []
      if (title !== undefined) parts.push(`title: ${v(title)}`)
      if (description !== undefined) parts.push(`meta: [{ name: 'description', content: ${v(description)} }]`)
      s.seoLine = `useHead({ ${parts.join(', ')} })`
    },
    render(lines) {
      const body = [...lines, ...(s.after ? [s.after] : [])]
      const d = [...decl.values()].map(x => x.code ?? x).sort((a, b) => a.includes('import(') - b.includes('import('))
      const imps = [...imports].map(([f, n]) => `import { ${[...n].join(', ')} } from '${f}'`)
      const script = [imps.join('\n'), head.join('\n'), d.join('\n'), s.seoLine].filter(Boolean).join('\n\n')
      return `<script setup lang="ts">\n${script}\n</script>\n\n<template>\n${(body.length ? body : ['<template v-if="false"></template>']).map(l => '  ' + l).join('\n')}\n</template>\n`
    },
  }
  return s
}
function isLive(v) { return v && ('$route' in v || '$use' in v || '$import' in v) }
function esc(v) { return v.replace(/&/g, '&amp;').replace(/"/g, '&quot;') }
