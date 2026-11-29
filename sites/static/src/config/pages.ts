import type { PageDef } from './types'
export type { PageDef } from './types'

export const pages: PageDef[] = [
  { path: '/', name: 'home', seo: { title: 'Home', description: 'Welcome to the shop' }, sections: [
    { id: 'Hero', title: 'Say "hi" & <welcome>', count: 3, dark: true },
    { id: 'RichText', text: 'First block' },
    { id: 'RichText', text: 'Second block' },
  ] },
  { path: '/about', name: 'about', seo: { title: 'About' }, sections: [
    { id: 'RichText', text: 'About us', wrapper: { tag: 'div', class: 'narrow' } },
  ] },
  { path: '/contact', name: 'contact', seo: { title: 'Contact' }, sections: [
    { id: 'Hero', title: 'Contact us', count: 1 },
    { id: 'ContactForm', category: 'forms', fields: [{ name: 'email', required: true }, { name: 'message', required: false }] },
  ] },
  { path: '/empty', name: 'empty', sections: [] },
]
