<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
</script>

<template>
  <section class="component">
    <Hero id="Hero" title="List" :count="2" />
  </section>
</template>
