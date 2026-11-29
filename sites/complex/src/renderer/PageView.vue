<template>
  <SectionList :items="items" :resolve="resolve" wrap />
  <RouterView v-if="page.children" />
</template>

<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, unref } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useConfigStore } from '@/stores/config'
import SectionList from './SectionList.vue'

const props = defineProps<{ name: string }>()
const route = useRoute(), config = useConfigStore(), page = config.getPage(props.name)
const modules = import.meta.glob(['/src/composables/*.ts', '/src/lib/*.ts'], { eager: true }) as Record<string, any>
const load = (ref: any, k: string) => modules['/src/' + ref.from.replace('@/', '') + '.ts'][ref[k]]

const live = new Map<string, any>()
const scan = (v: any) => {
  if (!v || typeof v !== 'object') return
  if (v.$use) { if (!live.has(v.$use)) live.set(v.$use, load(v, '$use')()) } else Object.values(v).forEach(scan)
}
scan([page.sections, page.variants, page.seo])
const resolve = (v: any): any => {
  if (!v || typeof v !== 'object') return v
  if (v.$route) return v.$route.split('.').reduce((o: any, k: string) => o?.[k], route)
  if (v.$use) return unref(live.get(v.$use))
  if (v.$import) return load(v, '$import')
  return Array.isArray(v) ? v.map(resolve) : v
}
const items = computed(() => config.getPageComponents(props.name, page.variants && resolve(page.variants.by)))

if (typeof page.sections === 'function') {
  const fetchLayout = async () => { config.fetched[props.name] ??= await (page.sections as any)() }
  onServerPrefetch(fetchLayout); onMounted(fetchLayout)
}
if (page.seo) useHead({
  title: () => resolve(page.seo!.title),
  meta: page.seo.description ? [{ name: 'description', content: () => resolve(page.seo!.description) }] : [],
})
</script>
