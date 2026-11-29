<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
const Listing = defineAsyncComponent(() => import('@/components/sections/Listing.vue'))
</script>

<template>
  <section class="component">
    <Hero id="Hero" title="Category" :count="0" />
  </section>
  <section class="component">
    <Listing id="Listing" :sort="route.query.sort" :of="route.params.id" />
  </section>
</template>
