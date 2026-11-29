// Trial: the site described in Mitosis JSON, written out by Mitosis. node gen.cjs <composition|options> <pagesDir>
const fs = require('node:fs'), path = require('node:path')
const { componentToVue, createMitosisNode } = require('@builder.io/mitosis')
// createMitosisComponent is not exported by the package, so the documented JSON shape is written out.
const createMitosisComponent = o => ({ '@type': '@builder.io/mitosis/component', imports: [], exports: {}, inputs: [], meta: {}, refs: {}, state: {}, hooks: { onMount: [], onEvent: [] }, context: { get: {}, set: {} }, subComponents: [], children: [], ...o })
const [api, dir] = process.argv.slice(2)
const C = '@/components/'
const imp = (name, folder = 'sections') => ({ imports: { [name]: 'default' }, path: `${C}${folder}/${name}${api === "options" ? ".lite" : ".vue"}` })
const el = (name, properties = {}, bindings = {}, children = []) => createMitosisNode({ name, properties,
  bindings: Object.fromEntries(Object.entries(bindings).map(([k, code]) => [k, { code, type: 'single', bindingType: 'expression' }])), children })
const sec = (child, tag = 'section', cls = 'component') => el(tag, { class: cls }, {}, [child])
const pages = {
  index: { imports: [imp('Hero'), imp('RichText')], nodes: [
    sec(el('Hero', { id: 'Hero', title: 'Say "hi" & <welcome>' }, { count: '3', dark: 'true' })),
    sec(el('RichText', { id: 'RichText', text: 'First block' })), sec(el('RichText', { id: 'RichText', text: 'Second block' }))] },
  about: { imports: [imp('RichText')], nodes: [sec(el('RichText', { id: 'RichText', text: 'About us' }), 'div', 'narrow')] },
  contact: { imports: [imp('Hero'), imp('ContactForm', 'forms')], nodes: [
    sec(el('Hero', { id: 'Hero', title: 'Contact us' }, { count: '1' })),
    sec(el('ContactForm', { id: 'ContactForm', category: 'forms' }, { fields: "[{ name: 'email', required: true }, { name: 'message', required: false }]" }))] },
  empty: { imports: [], nodes: [] },
}
fs.mkdirSync(dir, { recursive: true })
for (const [name, p] of Object.entries(pages)) {
  const component = createMitosisComponent({ name: name[0].toUpperCase() + name.slice(1) + 'Page', imports: p.imports, children: p.nodes })
  fs.writeFileSync(path.join(dir, name + '.vue'), componentToVue({ api, asyncComponentImports: api === 'options' })({ component, path: name }))
}
