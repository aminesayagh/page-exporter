import { defineStore } from 'pinia'
import { pages, type PageDef } from '@/config/pages'

const flat = (ps: PageDef[]): PageDef[] => ps.flatMap(p => [p, ...flat(p.children ?? [])])
const byName = new Map(flat(pages).map(p => [p.name, p]))
export const useConfigStore = defineStore('config', {
  state: () => ({ fetched: {} as Record<string, any> }),   // layouts that come from an API
  actions: {
    getPage(name: string) { return byName.get(name)! },
    getPageComponents(name: string, variant?: string) {
      const p = byName.get(name)
      if (p?.variants) return p.variants.layouts[variant!] ?? []
      return typeof p?.sections === 'function' ? this.fetched[name] ?? [] : p?.sections ?? []
    },
  },
})
