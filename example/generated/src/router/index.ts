import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'
import { routes } from './routes'

export function createAppRouter(ssr = false) {
  return createRouter({
    history: ssr ? createMemoryHistory(import.meta.env.BASE_URL) : createWebHistory(import.meta.env.BASE_URL),
    strict: true,
    routes,
  })
}
