<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

definePage({ name: 'black-friday' })

const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
</script>

<template>
  <section class="component">
    <Hero id="Hero" title="Black Friday" :count="99" />
  </section>
</template>
