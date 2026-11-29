<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

definePage({ name: 'search' })

const route = useRoute()
const Listing = defineAsyncComponent(() => import('@/components/sections/Listing.vue'))
</script>

<template>
  <section class="component">
    <Listing id="Listing" of="all" :sort="route.query.sort" />
  </section>
</template>
