<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, watch } from 'vue'
import { useProducts } from '@/stores/products'
const props = defineProps<{ productId: string; currency: string }>()
const store = useProducts()
const product = computed(() => store.items[props.productId])
onServerPrefetch(() => store.load(props.productId))
onMounted(() => store.load(props.productId))
watch(() => props.productId, id => id && store.load(id))
</script>
<template><article class="product"><h1>{{ product?.name }}</h1><span>{{ product?.price }} {{ currency }}</span></article></template>
<style scoped>.product { border: 1px solid rgb(5, 5, 5); }</style>
