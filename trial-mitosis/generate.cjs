// node generate.cjs <config.json> <app dir>   config = { pages: { '<route file>': <Mitosis component JSON> } }
const fs = require('node:fs'), path = require('node:path')
const { componentToVue } = require('@builder.io/mitosis')
const [config, app] = process.argv.slice(2)
const dir = path.join(app, 'src/pages'), { pages } = JSON.parse(fs.readFileSync(config, 'utf8'))
const toVue = componentToVue({ api: 'composition' }), out = {}
for (const [file, component] of Object.entries(pages)) {
  const code = toVue({ component, path: file })
  // Mitosis emits no template for a page without sections, which Vue can't render.
  out[file] = code.includes('<template>') ? code : '<template><template v-if="false"></template></template>\n\n' + code
}
fs.rmSync(dir, { recursive: true, force: true })
for (const [file, code] of Object.entries(out)) { const f = path.join(dir, file + '.vue'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, code + '\n') }
console.log(`${Object.keys(out).length} pages`)
