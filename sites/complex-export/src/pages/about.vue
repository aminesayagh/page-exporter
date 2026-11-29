<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useHead } from '@unhead/vue'

definePage({ name: 'about', alias: ['/about-us'] })

const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))

useHead({ title: 'About' })
</script>

<template>
  <div class="narrow">
    <RichText id="RichText" text="About us" />
  </div>
</template>
