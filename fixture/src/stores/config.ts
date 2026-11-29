// FIXTURE: stand-in for the real config.ts, which is not available here.
import { defineStore } from 'pinia'
const layouts: Record<string, any[]> = {
  'core-index': [
    { id: 'HeroBanner', title: 'Say "hi" & <welcome>', count: 3, dark: true },
    { id: 'NewsletterSignup', note: null },
  ],
  'contact-index': [
    { id: 'ContactIntro', title: 'Contact us' },
    { id: 'ContactForm', category: 'forms', fields: [{ name: 'email', required: true }, { name: 'message', required: false }] },
  ],
  'catalog-product-category': [
    { id: 'ProductDetail', currency: 'EUR' },
    { id: 'ReviewList', category: 'reviews', limit: 2 },
  ],
}
export const useConfigStore = defineStore('config', () => {
  const getPageComponents = (name: any) => layouts[name]
  return { getPageComponents }
})
