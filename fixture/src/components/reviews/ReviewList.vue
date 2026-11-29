<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
defineProps<{ limit: number }>()
const route = useRoute()
const loadedFor = ref('')
onMounted(() => { loadedFor.value = route.params.id as string }) // no watch: relies on remount
const open = ref(false)
</script>
<template><div class="reviews"><button class="toggle" @click="open = !open">{{ open ? 'open' : 'closed' }}</button><i class="loaded">{{ loadedFor }}</i><ul><li v-for="n in limit" :key="n">review {{ n }}</li></ul></div></template>
<style scoped>.reviews { border: 1px solid rgb(5, 5, 5); }</style>
