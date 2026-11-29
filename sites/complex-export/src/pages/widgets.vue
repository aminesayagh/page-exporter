<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { formatPrice, Badge } from '@/lib/widgets'

definePage({ name: 'widgets' })

const priceTablePrices = [1, 2.5]
const PriceTable = defineAsyncComponent(() => import('@/components/sections/PriceTable.vue'))
const TwoColumns = defineAsyncComponent(() => import('@/components/sections/TwoColumns.vue'))
const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
</script>

<template>
  <section class="component">
    <PriceTable id="PriceTable" :format="formatPrice" :badge="Badge" :prices="priceTablePrices" />
  </section>
  <section class="component">
    <TwoColumns id="TwoColumns" :gap="4">
      <RichText id="RichText" text="left" />
      <Hero id="Hero" title="right" :count="5" />
    </TwoColumns>
  </section>
</template>
