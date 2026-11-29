<script setup lang="ts">
import { useLangType } from '@/composables/page'
import { defineAsyncComponent } from 'vue'

definePage({ name: 'intl' })

const langType = useLangType()
const EnProductLayout = defineAsyncComponent(() => import('@/layouts/intl.en-product.vue'))
const FrProductLayout = defineAsyncComponent(() => import('@/layouts/intl.fr-product.vue'))
const EnCategoryLayout = defineAsyncComponent(() => import('@/layouts/intl.en-category.vue'))
</script>

<template>
  <EnProductLayout v-if="langType === 'en-product'" />
  <FrProductLayout v-else-if="langType === 'fr-product'" />
  <EnCategoryLayout v-else-if="langType === 'en-category' || langType === 'fr-category'" />
</template>
