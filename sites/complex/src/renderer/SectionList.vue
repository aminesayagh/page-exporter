<template>
  <template v-for="(item, i) in list" :key="i">
    <component v-if="wrap" :is="item.wrapper?.tag ?? 'section'" :class="item.wrapper ? item.wrapper.class : 'component'">
      <component :is="item.component" v-bind="item.bind"><SectionList v-if="item.children" :items="item.children" :resolve="resolve" /></component>
    </component>
    <component v-else :is="item.component" v-bind="item.bind"><SectionList v-if="item.children" :items="item.children" :resolve="resolve" /></component>
  </template>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { cached } from './cache'
const props = defineProps<{ items: any[]; resolve: (v: any) => any; wrap?: boolean }>()
const list = computed(() => props.items.map(({ wrapper, children, ...item }) => ({
  wrapper, children,
  bind: Object.fromEntries(Object.entries(item).map(([k, v]) => [k, props.resolve(v)])),
  component: cached(`${item.category ?? 'sections'}/${item.id}`, () => defineAsyncComponent(
    () => import(`@/components/${item.category ?? 'sections'}/${item.id}.vue`))),
})))
</script>
