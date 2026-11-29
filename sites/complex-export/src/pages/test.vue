<script setup lang="ts">
import { useExperiment } from '@/composables/page'
import { defineAsyncComponent } from 'vue'

definePage({ name: 'ab' })

const experiment = useExperiment()
const ALayout = defineAsyncComponent(() => import('@/layouts/ab.a.vue'))
const BLayout = defineAsyncComponent(() => import('@/layouts/ab.b.vue'))
</script>

<template>
  <ALayout v-if="experiment === 'a'" />
  <BLayout v-else-if="experiment === 'b'" />
</template>
