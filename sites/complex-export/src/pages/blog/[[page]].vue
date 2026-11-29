<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

definePage({ name: 'blog' })

const route = useRoute()
const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
</script>

<template>
  <section class="component">
    <RichText id="RichText" :text="route.params.page" />
  </section>
</template>
