<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const ProductDetail = defineAsyncComponent(() => import('@/components/sections/ProductDetail.vue'))
const RichText = defineAsyncComponent(() => import('@/components/sections/RichText.vue'))
</script>

<template>
  <section class="component">
    <ProductDetail id="ProductDetail" :productId="route.params.id" currency="EUR" />
  </section>
  <section class="component">
    <RichText id="RichText" text="Livraison" />
  </section>
</template>
