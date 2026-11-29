<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

definePage({ name: 'live' })

const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
</script>

<template>
  <section class="component">
    <RichText id="RichText" text="From API" />
  </section>
</template>
