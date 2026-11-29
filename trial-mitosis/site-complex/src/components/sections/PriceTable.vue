<script setup lang="ts">
import type { Component } from 'vue'
defineProps<{ prices: number[]; format: (n: number) => string; badge: Component }>()
</script>
<template><table class="prices"><tbody><tr v-for="p in prices" :key="p"><td>{{ format(p) }} <component :is="badge" /></td></tr></tbody></table></template>
