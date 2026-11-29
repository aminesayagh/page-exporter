<script setup lang="ts">defineProps<{ title: string; count: number; dark?: boolean }>()</script>
<template><h1 class="hero" :class="{ dark }">{{ title }} ({{ count }})</h1></template>
<style scoped>.hero { color: rgb(1, 2, 3); }</style>
