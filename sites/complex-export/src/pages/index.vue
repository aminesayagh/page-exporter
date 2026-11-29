<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useHead } from '@unhead/vue'

definePage({ name: 'home' })

const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))

useHead({ title: 'Home', meta: [{ name: 'description', content: 'Welcome to the shop' }] })
</script>

<template>
  <section class="component">
    <Hero id="Hero" title="Say &quot;hi&quot; &amp; <welcome>" :count="3" :dark="true" />
  </section>
  <section class="component">
    <RichText id="RichText" text="First block" />
  </section>
  <section class="component">
    <RichText id="RichText" text="Second block" />
  </section>
</template>
