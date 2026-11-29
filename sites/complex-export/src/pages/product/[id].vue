<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useProductTitle } from '@/composables/page'

definePage({ name: 'product' })

const route = useRoute()
const productTitle = useProductTitle()
const ProductDetail = defineAsyncComponent(() => import('@/components/sections/ProductDetail.vue'))

useHead({ title: productTitle })
</script>

<template>
  <section class="component">
    <ProductDetail id="ProductDetail" :productId="route.params.id" currency="EUR" />
  </section>
</template>
