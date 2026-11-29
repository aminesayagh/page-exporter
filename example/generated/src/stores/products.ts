import { defineStore } from 'pinia'
export const useProducts = defineStore('products', {
  state: () => ({ items: {} as Record<string, { name: string; price: number }> }),
  actions: { async load(id: string) {
    if (!this.items[id]) this.items[id] = await (await fetch(`${(globalThis as any).__API_BASE__ ?? ''}/api/products/${id}`)).json()
  } },
})
