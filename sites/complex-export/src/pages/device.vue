<script setup lang="ts">
import { useDevice } from '@/composables/page'
import { defineAsyncComponent } from 'vue'

definePage({ name: 'device' })

const device = useDevice()
const DesktopLayout = defineAsyncComponent(() => import('@/layouts/device.desktop.vue'))
const MobileLayout = defineAsyncComponent(() => import('@/layouts/device.mobile.vue'))
</script>

<template>
  <DesktopLayout v-if="device === 'desktop'" />
  <MobileLayout v-else-if="device === 'mobile'" />
</template>
