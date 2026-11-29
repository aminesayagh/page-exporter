<template>
  <template v-for="item in componentsList" :key="item.id">
    <section class="component">
      <component :is="item.component" v-bind="item || {}"/>
    </section>
  </template>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import { useConfigStore } from '@/stores/config'

const $route = useRoute()
const config = useConfigStore()
const componentsList = computed(() => {
  const components = config.getPageComponents($route.name) ?? []
  return components.map((item: any) => ({
    ...item,
    component: defineAsyncComponent(
      () => import(`@/components/${item.category ?? 'sections'}/${item.id}.vue`)
    )
  }))
})
</script>
