import { defineComponent, h } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { pages, type PageDef } from '@/config/pages'
import { redirects } from './redirects'

const toRoute = (p: PageDef): any => ({
  path: p.path, name: p.name, alias: p.alias ?? [],
  component: () => import('@/renderer/PageView.vue').then(m =>
    defineComponent({ setup: () => () => h(m.default, { name: p.name }) })),
  ...(p.children ? { name: undefined, children: p.children.map(toRoute) } : {}),
})
export const routes: RouteRecordRaw[] = [...redirects, ...pages.map(toRoute)]
