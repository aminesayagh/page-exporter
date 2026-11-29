<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
</script>

<template>
  <section class="component">
    <RichText id="RichText" text="Bonjour" />
  </section>
  <section class="component">
    <Hero id="Hero" title="FR" :count="1" />
  </section>
</template>
