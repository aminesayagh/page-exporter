import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'core-index',
    meta: {},
    component: () => import('@/views/core.index.vue')
  },
  {
    path: '/contact',
    name: 'contact-index',
    meta: {},
    component: () => import('@/views/contact.index.vue')
  },
  {
    path: '/empty',
    name: 'empty-index',
    meta: {},
    component: () => import('@/views/page.vue')
  },
  {
    path: '/:id',
    name: 'catalog-product-category',
    meta: {},
    component: () => import('@/views/page.vue')
  }
]

export function createAppRouter(ssr = false) {
  return createRouter({
    history: ssr
      ? createMemoryHistory(import.meta.env.BASE_URL)
      : createWebHistory(import.meta.env.BASE_URL),
    strict: true,
    routes,
  })
}
