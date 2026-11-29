<script setup lang="ts">
import { useLocale } from '@/composables/page'
import { defineAsyncComponent } from 'vue'

definePage({ name: 'hello' })

const locale = useLocale()
const EnLayout = defineAsyncComponent(() => import('@/layouts/hello.en.vue'))
const FrLayout = defineAsyncComponent(() => import('@/layouts/hello.fr.vue'))
</script>

<template>
  <EnLayout v-if="locale === 'en'" />
  <FrLayout v-else-if="locale === 'fr'" />
</template>
