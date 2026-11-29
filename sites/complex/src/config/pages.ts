import type { PageDef } from './types'
export type { PageDef } from './types'
const C = '@/composables/page'

export const pages: PageDef[] = [
  { path: '/', name: 'home', seo: { title: 'Home', description: 'Welcome to the shop' }, sections: [
    { id: 'Hero', title: 'Say "hi" & <welcome>', count: 3, dark: true },
    { id: 'RichText', text: 'First block' }, { id: 'RichText', text: 'Second block' }] },
  { path: '/about', name: 'about', alias: ['/about-us'], seo: { title: 'About' }, sections: [
    { id: 'RichText', text: 'About us', wrapper: { tag: 'div', class: 'narrow' } }] },
  { path: '/contact', name: 'contact', seo: { title: 'Contact' }, sections: [
    { id: 'Hero', title: 'Contact us', count: 1 },
    { id: 'ContactForm', category: 'forms', fields: [{ name: 'email', required: true }, { name: 'message', required: false }] }] },
  { path: '/empty', name: 'empty', sections: [] },
  // 3, 20, 27, 29
  { path: '/product/:id', name: 'product', seo: { title: { $use: 'useProductTitle', from: C } }, sections: [
    { id: 'ProductDetail', productId: { $route: 'params.id' }, currency: 'EUR' }] },
  // 4: one variable, several layouts
  { path: '/:id', name: 'entity', variants: { by: { $use: 'useEntityType', from: C }, layouts: {
    product: [{ id: 'ProductDetail', productId: { $route: 'params.id' }, currency: 'EUR' }],
    category: [{ id: 'Hero', title: 'Category', count: 0 }, { id: 'Listing', sort: { $route: 'query.sort' }, of: { $route: 'params.id' } }] } } },
  // 5: special id
  { path: '/black-friday', name: 'black-friday', sections: [{ id: 'Hero', title: 'Black Friday', count: 99 }] },
  // 6
  { path: '/c/:category/:id', name: 'in-category', sections: [
    { id: 'RichText', text: { $route: 'params.category' } }, { id: 'ProductDetail', productId: { $route: 'params.id' }, currency: 'USD' }] },
  // 7: en-category and de-category are identical and must share a file
  { path: '/i/:lang/:id', name: 'intl', variants: { by: { $use: 'useLangType', from: C }, layouts: {
    'en-product': [{ id: 'ProductDetail', productId: { $route: 'params.id' }, currency: 'USD' }],
    'fr-product': [{ id: 'ProductDetail', productId: { $route: 'params.id' }, currency: 'EUR' }, { id: 'RichText', text: 'Livraison' }],
    'en-category': [{ id: 'Hero', title: 'List', count: 2 }],
    'fr-category': [{ id: 'Hero', title: 'List', count: 2 }] } } },
  // 8: catch-all and optional
  { path: '/docs/:path(.*)', name: 'docs', sections: [{ id: 'RichText', text: { $route: 'params.path' } }] },
  { path: '/blog/:page?', name: 'blog', sections: [{ id: 'RichText', text: { $route: 'params.page' } }] },
  // 9
  { path: '/search', name: 'search', sections: [{ id: 'Listing', of: 'all', sort: { $route: 'query.sort' } }] },
  // 10
  { path: '/account', name: 'account-shell', sections: [{ id: 'RichText', text: 'Account menu' }], children: [
    { path: '', name: 'account', sections: [{ id: 'RichText', text: 'Account home' }] },
    { path: 'orders', name: 'orders', sections: [{ id: 'RichText', text: 'Orders' }] }] },
  // 12-15
  { path: '/hello', name: 'hello', variants: { by: { $use: 'useLocale', from: C }, layouts: {
    en: [{ id: 'RichText', text: 'Hello' }], fr: [{ id: 'RichText', text: 'Bonjour' }, { id: 'Hero', title: 'FR', count: 1 }] } } },
  { path: '/dashboard', name: 'dashboard', variants: { by: { $use: 'useRole', from: C }, layouts: {
    guest: [{ id: 'RichText', text: 'Please log in' }], admin: [{ id: 'Hero', title: 'Admin', count: 7 }] } } },
  { path: '/device', name: 'device', variants: { by: { $use: 'useDevice', from: C }, layouts: {
    desktop: [{ id: 'RichText', text: 'Desktop' }], mobile: [{ id: 'RichText', text: 'Mobile' }] } } },
  { path: '/test', name: 'ab', variants: { by: { $use: 'useExperiment', from: C }, layouts: {
    a: [{ id: 'RichText', text: 'A' }], b: [{ id: 'RichText', text: 'B' }] } } },
  // 16
  { path: '/live', name: 'live', sections: async () => (await fetch(`${(globalThis as any).__API_BASE__ ?? ''}/api/layout`)).json() },
  // 21, 24, 26
  { path: '/widgets', name: 'widgets', sections: [
    { id: 'PriceTable', format: { $import: 'formatPrice', from: '@/lib/widgets' }, badge: { $import: 'Badge', from: '@/lib/widgets' }, prices: [1, 2.5] },
    { id: 'TwoColumns', gap: 4, children: [{ id: 'RichText', text: 'left' }, { id: 'Hero', title: 'right', count: 5 }] }] },
  // 11
  { path: '/:path(.*)', name: 'not-found', seo: { title: 'Not found' }, sections: [{ id: 'RichText', text: 'Page not found' }] },
]
