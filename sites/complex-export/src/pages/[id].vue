<script setup lang="ts">
import { useEntityType } from '@/composables/page'
import { defineAsyncComponent } from 'vue'

definePage({ name: 'entity' })

const entityType = useEntityType()
const ProductLayout = defineAsyncComponent(() => import('@/layouts/entity.product.vue'))
const CategoryLayout = defineAsyncComponent(() => import('@/layouts/entity.category.vue'))
</script>

<template>
  <ProductLayout v-if="entityType === 'product'" />
  <CategoryLayout v-else-if="entityType === 'category'" />
</template>
