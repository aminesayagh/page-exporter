<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
</script>

<template>
  <section class="component">
    <RichText id="RichText" text="Account menu" />
  </section>
  <RouterView />
</template>
