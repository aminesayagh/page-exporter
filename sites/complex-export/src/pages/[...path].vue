<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useHead } from '@unhead/vue'

definePage({ name: 'not-found' })

const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))

useHead({ title: 'Not found' })
</script>

<template>
  <section class="component">
    <RichText id="RichText" text="Page not found" />
  </section>
</template>
