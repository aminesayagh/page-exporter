// Stands in for the server script: writes the complex website as Mitosis JSON.
const fs = require('node:fs')
const node = (name, properties = {}, bindings = {}, children = []) => ({ '@type': '@builder.io/mitosis/node', name, meta: {}, scope: {}, properties, bindings: Object.fromEntries(Object.entries(bindings).map(([k, code]) => [k, { code, type: 'single', bindingType: 'expression' }])), children })
const sec = (child, tag = 'section', cls = 'component') => node(tag, { class: cls }, {}, [child])
const S = (id, props = {}, binds = {}, kids) => node(id, { id, ...props }, binds, kids)
const show = (when, ...kids) => node('Show', {}, { when }, kids)
const FOLDER = { ContactForm: 'forms' }, NAMED = { useRoute: 'vue-router', useHead: '@unhead/vue', formatPrice: '@/lib/widgets', Badge: '@/lib/widgets' }
const page = (name, children, { pre = '', alias, seo, parent } = {}) => {
  const used = new Set(); const walk = n => { if (/^[A-Z]/.test(n.name) && !['Show', 'RouterView', 'Fragment'].includes(n.name)) used.add(n.name); n.children.forEach(walk) }; children.forEach(walk)
  const code = [parent ? '' : `definePage({ name: '${name}'${alias ? `, alias: ['${alias}']` : ''} })`, pre, seo ? `useHead(${seo})` : ''].filter(Boolean).join('\n')
  const text = code + JSON.stringify(children)
  const imports = [...used].map(n => ({ imports: { [n]: 'default' }, path: `@/components/${FOLDER[n] ?? 'sections'}/${n}.vue` }))
  for (const n of new Set(text.match(/\b(use[A-Z]\w+|formatPrice|Badge)\b/g) ?? [])) imports.push({ imports: { [n]: n }, path: NAMED[n] ?? '@/composables/page' })
  return { '@type': '@builder.io/mitosis/component', name: name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase()) + 'Page', imports, exports: {}, inputs: [], meta: {}, refs: {}, state: {}, children, subComponents: [], context: { get: {}, set: {} }, hooks: { onMount: [], onEvent: [], preComponent: { code } } }
}
const Hero = (title, count, more) => sec(S('Hero', { title }, { count: String(count), ...more }))
const Rich = text => sec(S('RichText', { text })), RichLive = e => sec(S('RichText', {}, { text: e }))
const Product = cur => sec(S('ProductDetail', { currency: cur }, { productId: 'route.params.id' }))
const route = 'const route = useRoute()', use = (v, f) => `const ${v} = ${f}()`
const TRICKY = `"double" 'single' & <b> {{ 1 + 1 }} \`tick\` \${x} \\ é 漢\nline2`
const pages = {
  index: page('home', [Hero('Say "hi" & <welcome>', 3, { dark: 'true' }), Rich('First block'), Rich('Second block')], { seo: "{ title: 'Home', meta: [{ name: 'description', content: 'Welcome to the shop' }] }" }),
  about: page('about', [sec(S('RichText', { text: 'About us' }), 'div', 'narrow')], { alias: '/about-us', seo: "{ title: 'About' }" }),
  contact: page('contact', [Hero('Contact us', 1), sec(S('ContactForm', { category: 'forms' }, { fields: "[{ name: 'email', required: true }, { name: 'message', required: false }]" }))], { seo: "{ title: 'Contact' }" }),
  empty: page('empty', []),
  'product/[id]': page('product', [Product('EUR')], { pre: route + '\n' + use('productTitle', 'useProductTitle'), seo: '{ title: productTitle }' }),
  '[id]': page('entity', [show("entityType === 'product'", Product('EUR')), show("entityType === 'category'", Hero('Category', 0), sec(S('Listing', {}, { sort: 'route.query.sort', of: 'route.params.id' })))], { pre: route + '\n' + use('entityType', 'useEntityType') }),
  'black-friday': page('black-friday', [Hero('Black Friday', 99)]),
  'c/[category]/[id]': page('in-category', [RichLive('route.params.category'), Product('USD')], { pre: route }),
  'i/[lang]/[id]': page('intl', [show("langType === 'en-product'", Product('USD')), show("langType === 'fr-product'", Product('EUR'), Rich('Livraison')), show("langType === 'en-category' || langType === 'fr-category'", Hero('List', 2))], { pre: route + '\n' + use('langType', 'useLangType') }),
  'docs/[...path]': page('docs', [RichLive('route.params.path')], { pre: route }),
  'blog/[[page]]': page('blog', [RichLive('route.params.page')], { pre: route }),
  search: page('search', [sec(S('Listing', { of: 'all' }, { sort: 'route.query.sort' }))], { pre: route }),
  account: page('account-shell', [Rich('Account menu'), node('RouterView')], { parent: true }),
  'account/index': page('account', [Rich('Account home')]),
  'account/orders': page('orders', [Rich('Orders')]),
  hello: page('hello', [show("locale === 'en'", Rich('Hello')), show("locale === 'fr'", Rich('Bonjour'), Hero('FR', 1))], { pre: use('locale', 'useLocale') }),
  'hello-shared': page('hello-shared', [RichLive("locale === 'fr' ? 'Bonjour' : 'Hello'"), show("locale === 'fr'", Hero('FR', 1))], { pre: use('locale', 'useLocale') }),
  dashboard: page('dashboard', [show("role === 'guest'", Rich('Please log in')), show("role === 'admin'", Hero('Admin', 7))], { pre: use('role', 'useRole') }),
  device: page('device', [show("device === 'desktop'", Rich('Desktop')), show("device === 'mobile'", Rich('Mobile'))], { pre: use('device', 'useDevice') }),
  test: page('ab', [show("experiment === 'a'", Rich('A')), show("experiment === 'b'", Rich('B'))], { pre: use('experiment', 'useExperiment') }),
  live: page('live', [Rich('From API')]),
  widgets: page('widgets', [sec(S('PriceTable', {}, { format: 'formatPrice', badge: 'Badge', prices: '[1, 2.5]' })), sec(S('TwoColumns', {}, { gap: '4' }, [S('RichText', { text: 'left' }), S('Hero', { title: 'right' }, { count: '5' })]))]),
  tricky: page('tricky', [Rich(TRICKY)]),
  '[...path]': page('not-found', [Rich('Page not found')], { seo: "{ title: 'Not found' }" }),
}
fs.writeFileSync(process.argv[2], JSON.stringify({ pages }, null, 1))
