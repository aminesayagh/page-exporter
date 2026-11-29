// Usage: node export.mjs <sourceRoot> <outRoot> [--layout-key=name|meta.name]
// Runs the app's own router and config store through Vite, then rewrites only the
// section loop of each config-driven view. Anything it can't prove safe is an error.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'
import { createPinia, setActivePinia } from 'pinia'
import { parse, compileTemplate, babelParse, MagicString } from 'vue/compiler-sfc'

const [srcArg, outArg, ...flags] = process.argv.slice(2)
const src = path.resolve(srcArg), out = path.resolve(outArg)
const layoutKey = flags.find(f => f.startsWith('--layout-key='))?.split('=')[1]
const fail = msg => { throw new Error(msg) }
const CONFIG = /['"]@\/stores\/config['"]/
if (layoutKey && !['name', 'meta.name'].includes(layoutKey)) fail(`unknown layout key ${layoutKey}`)
if (out === src || src.startsWith(out + path.sep) || out.startsWith(src + path.sep)) fail('outRoot must be separate from sourceRoot')
// The output is meant to be edited by hand, so regenerating over it must be deliberate.
if (fs.existsSync(out) && fs.readdirSync(out).length && !flags.includes('--force')) fail(`${out} is not empty; pass --force to replace it`)

const vite = await createServer({ root: src, configFile: path.join(src, 'vite.config.ts'), server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const report = []
try {
  setActivePinia(createPinia())
  const { useConfigStore } = await vite.ssrLoadModule('/src/stores/config.ts')
  const { createAppRouter } = await vite.ssrLoadModule('/src/router/index.ts')
  const config = useConfigStore()
  const routes = createAppRouter(true).getRoutes()

  const pages = []
  const routerFile = path.join(src, 'src/router/index.ts')
  const routeNodes = findRoutes(fs.readFileSync(routerFile, 'utf8'))
  for (const r of routes) {
    const name = String(r.name ?? fail(`route ${r.path} has no name`))
    const node = routeNodes.get(name) ?? fail(`route "${name}" not found as a literal in the router`)
    const viewPath = path.join(src, node.view.replace(/^@\//, 'src/'))
    const view = fs.readFileSync(viewPath, 'utf8')
    if (!view.includes('getPageComponents')) continue
    const items = resolveLayout(r, config)
    for (const it of items) checkItem(it, name)
    const code = transformView(view, items, name, r.path.includes(':'))
    pages.push({ name, code, node })
    report.push({ route: r.path, name, sections: items.map(i => `${i.category ?? 'sections'}/${i.id}`) })
  }

  // Write only after every page was generated and compiled.
  fs.rmSync(out, { recursive: true, force: true })
  fs.cpSync(src, out, { recursive: true, filter: f => !/(^|[/\\])(node_modules|dist|\.git)([/\\]|$)/.test(path.relative(src, f)) })
  const router = new MagicString(fs.readFileSync(routerFile, 'utf8'))
  fs.mkdirSync(path.join(out, 'src/pages'), { recursive: true })
  for (const p of pages) {
    fs.writeFileSync(path.join(out, `src/pages/${p.name}.vue`), p.code)
    router.overwrite(p.node.start, p.node.end, `'@/pages/${p.name}.vue'`)
  }
  fs.writeFileSync(path.join(out, 'src/router/index.ts'), router.toString())
  fs.rmSync(path.join(out, 'src/stores/config.ts'))
  // Views replaced by pages are dead code now, and still import the config store.
  for (const v of new Set(pages.map(p => p.node.view))) fs.rmSync(path.join(out, v.replace(/^@\//, 'src/')))
  for (const f of walk(path.join(out, 'src'))) if (CONFIG.test(fs.readFileSync(f, 'utf8'))) fail(`${path.relative(out, f)} still imports the config store`)
  console.log(JSON.stringify(report, null, 1))
} finally { await vite.close() }

function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(vue|[jt]s)$/.test(e.name) ? [path.join(d, e.name)] : []) }

// name literal + `() => import('...')` literal, per route object
function findRoutes(code) {
  const found = new Map()
  const visit = n => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) return n.forEach(visit)
    if (n.type === 'ObjectExpression') {
      const get = k => n.properties.find(p => p.key?.name === k)?.value
      const nm = get('name'), imp = get('component')?.body
      const arg = imp?.source ?? imp?.arguments?.[0]
      if (nm?.type === 'StringLiteral' && arg?.type === 'StringLiteral') found.set(nm.value, { view: arg.value, start: arg.start, end: arg.end })
    }
    for (const [k, v] of Object.entries(n)) if (k !== 'loc' && v && typeof v === 'object') visit(v)
  }
  visit(babelParse(code, { sourceType: 'module', plugins: ['typescript'] }).program)
  return found
}

// The issue's sample reads meta.name while its routes only set name. Don't guess:
// when both keys give different layouts, the caller has to choose.
function resolveLayout(r, config) {
  const byName = config.getPageComponents(r.name), byMeta = config.getPageComponents(r.meta.name)
  if (!layoutKey && JSON.stringify(byName) !== JSON.stringify(byMeta)) fail(`route "${String(r.name)}": route.name and route.meta.name select different layouts; pass --layout-key`)
  const v = (layoutKey === 'meta.name' ? byMeta : byName) ?? []
  return v
}

function checkItem(item, route) {
  const file = path.join(src, 'src/components', item.category ?? 'sections', `${item.id}.vue`)
  if (!fs.existsSync(file)) fail(`${route}: missing section file ${path.relative(src, file)}`)
  // Static export can only freeze plain data.
  const plain = (v, at) => {
    if (v === null || ['string', 'boolean'].includes(typeof v) || Number.isFinite(v)) return
    if (Array.isArray(v)) return v.forEach((x, i) => plain(x, `${at}[${i}]`))
    if (typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v))) return Object.entries(v).forEach(([k, x]) => x !== undefined && plain(x, `${at}.${k}`))
    fail(`${route}: ${at} is not plain data (${typeof v}) and needs explicit handling`)
  }
  plain(item, item.id)
  // `component` is added by the loop itself, so exporting drops it; a section reading it would break.
  const s = propsSource(file)
  if (s && /\bcomponent\s*[?:]/.test(s)) console.warn(`warning: ${item.id} may declare a "component" prop; check by hand`)
}
function propsSource(file) {
  const { descriptor } = parse(fs.readFileSync(file, 'utf8'), { filename: file })
  return descriptor.scriptSetup && (descriptor.scriptSetup.content.match(/defineProps[\s\S]*?\)/)?.[0] ?? '')
}

function transformView(code, items, route, dynamic) {
  const { descriptor, errors } = parse(code, { filename: route + '.vue' })
  if (errors.length) fail(`${route}: ${errors[0].message}`)
  const ms = new MagicString(code)
  // 1. Template: find the v-for over componentsList and its <component :is>.
  let loop, dyn
  const visit = n => {
    const f = n.props?.find(p => p.type === 7 && p.name === 'for')
    if (f && /\bcomponentsList\b/.test(f.exp.loc.source)) loop = n
    if (n.tag === 'component') dyn = n
    n.children?.forEach(visit)
  }
  visit(descriptor.template.ast)
  if (!loop || !dyn) fail(`${route}: section loop not recognised`)
  const inner = loop.children[0].loc.start.offset, innerEnd = loop.children.at(-1).loc.end.offset
  const wrap = [code.slice(inner, dyn.loc.start.offset), code.slice(dyn.loc.end.offset, innerEnd)]
  if (/\bitem\b/.test(wrap.join(''))) fail(`${route}: wrapper reads item and needs explicit handling`)

  // 2. One async import per distinct file, one tag per item.
  const imports = new Map(), consts = [], used = new Set()
  const tags = items.map((item, i) => {
    const file = `@/components/${item.category ?? 'sections'}/${item.id}.vue`
    if (!imports.has(file)) {
      let v = item.id.replace(/(^|[^A-Za-z0-9]+)([A-Za-z0-9])/g, (_, __, c) => c.toUpperCase())
      if (used.has(v) || !/^[A-Z]/.test(v)) v = 'Section' + v + (used.has('Section' + v) ? i : '')
      used.add(v); imports.set(file, v)
    }
    const tag = imports.get(file), attrs = [], rest = {}
    for (const [k, val] of Object.entries(item)) {
      if (val === undefined) continue
      // Names Vue treats specially, and nested values, stay in an explicit v-bind object.
      const special = !/^[a-zA-Z_][\w-]*$/.test(k) || /^(key|ref|ref_for|ref_key|is|slot|on[A-Z].*|v-.*)$/.test(k)
      if (special || (val !== null && typeof val === 'object')) rest[k] = val
      else if (typeof val === 'string') attrs.push(`${k}="${val.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`)
      else attrs.push(`:${k}="${val}"`)
    }
    // The source loop rebuilds its async components on every navigation, remounting each section.
    // Sections may rely on that to reload data, so keep it where the URL has params.
    if (dynamic && !('key' in rest)) attrs.push(':key="$route.fullPath"')
    if (Object.keys(rest).length) {
      const c = tag[0].toLowerCase() + tag.slice(1) + 'Props' + (consts.some(x => x.startsWith(`const ${tag[0].toLowerCase() + tag.slice(1)}Props `)) ? i : '')
      consts.push(`const ${c} = ${JSON.stringify(rest, null, 2).replace(/<\/script/gi, '<\\/script')}`)
      attrs.push(`v-bind="${c}"`)
    }
    return wrap[0].trim() + '\n    ' + `<${[tag, ...attrs].join(' ')} />` + '\n  ' + wrap[1].trim()
  })
  ms.overwrite(loop.loc.start.offset, loop.loc.end.offset, tags.join('\n  ') || '<template v-if="false"><!-- no sections in this layout --></template>')

  // 3. Script: drop the loop's own declarations, keep everything else.
  const ss = descriptor.scriptSetup, base = ss.loc.start.offset
  const ast = babelParse(ss.content, { sourceType: 'module', plugins: ['typescript'] }).program
  let last = 0
  for (const st of ast.body) {
    const dname = st.type === 'VariableDeclaration' && st.declarations.length === 1 ? st.declarations[0].id.name : null
    if (dname === 'componentsList' || dname === 'config' || (st.type === 'ImportDeclaration' && CONFIG.test(`'${st.source.value}'`))) ms.remove(base + st.start, base + st.end)
    last = Math.max(last, st.end)
  }
  const lines = [...imports].map(([f, v]) => `const ${v} = defineAsyncComponent(() => import('${f}'))`).concat(consts)
  ms.appendLeft(base + last, '\n' + lines.join('\n'))
  let outCode = ms.toString()
  // Remove imports the loop no longer needs.
  for (const [id, mod] of [['computed', 'vue'], ['useRoute', 'vue-router'], ['defineAsyncComponent', 'vue']]) {
    const rest = outCode.replace(new RegExp(`import \\{[^}]*\\} from '${mod}'\\n`), '')
    if (id === 'useRoute' && !/\$route\b(?!\s*=\s*useRoute)/.test(rest)) outCode = outCode.replace(/const \$route = useRoute\(\)\n/, '')
    const body = outCode.replace(new RegExp(`import \\{[^}]*\\} from '${mod}'\\n`), '')
    if (!new RegExp(`\\b${id}\\b`).test(body)) outCode = outCode.replace(new RegExp(`(import \\{)([^}]*)(\\} from '${mod}'\\n)`), (_, a, b, c) => { const k = b.split(',').map(s => s.trim()).filter(s => s && s !== id); return k.length ? `${a} ${k.join(', ')} ${c}` : '' })
  }
  if (!/import \{[^}]*defineAsyncComponent/.test(outCode) && imports.size) outCode = outCode.replace(/(<script setup[^>]*>\n)/, `$1import { defineAsyncComponent } from 'vue'\n`)
  outCode = outCode.replace(/\n{3,}/g, '\n\n').replace(/<script([^>]*)>\n+/, '<script$1>\n').replace(/\n+<\/script>/, '\n</script>')
  if (/getPageComponents|componentsList|useConfigStore/.test(outCode)) fail(`${route}: leftover config usage needs explicit handling`)

  // 4. The result must compile and keep no unresolved template variables.
  const p = parse(outCode, { filename: route + '.vue' })
  if (p.errors.length) fail(`${route}: ${p.errors[0].message}`)
  const t = compileTemplate({ source: p.descriptor.template?.content ?? '', filename: route, id: 'x' })
  if (t.errors.length) fail(`${route}: ${t.errors[0]}`)
  return outCode
}
