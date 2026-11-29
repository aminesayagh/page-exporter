<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

definePage({ name: 'in-category' })

const route = useRoute()
const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
const ProductDetail = defineAsyncComponent(() => import('@/components/sections/ProductDetail.vue'))
</script>

<template>
  <section class="component">
    <RichText id="RichText" :text="route.params.category" />
  </section>
  <section class="component">
    <ProductDetail id="ProductDetail" :productId="route.params.id" currency="USD" />
  </section>
</template>
