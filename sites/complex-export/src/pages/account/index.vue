<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

definePage({ name: 'account' })

const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
</script>

<template>
  <section class="component">
    <RichText id="RichText" text="Account home" />
  </section>
</template>
