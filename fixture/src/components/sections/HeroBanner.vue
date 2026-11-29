<script setup lang="ts">
import { onMounted, ref } from 'vue'
defineProps<{ title: string; count: number; dark?: boolean }>()
const mounted = ref(false)
onMounted(() => { mounted.value = true })
</script>
<template><h1 :class="{ dark }" :data-mounted="mounted">{{ title }} ({{ count }})</h1></template>
<style scoped>h1 { color: rgb(1, 2, 3); }</style>
