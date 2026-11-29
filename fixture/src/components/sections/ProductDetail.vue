<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
defineProps<{ currency: string }>()
const route = useRoute()
const id = computed(() => route.params.id as string)
const product = ref('')
const load = async () => { product.value = `product ${id.value}` }
onServerPrefetch(load)
onMounted(load)
watch(id, load)
</script>
<template><article><h1>{{ product }} in {{ currency }}</h1></article></template>
