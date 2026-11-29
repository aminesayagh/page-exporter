<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
</script>

<template>
  <section class="component">
    <Hero id="Hero" title="Admin" :count="7" />
  </section>
</template>
