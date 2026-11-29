<script setup lang="ts">defineProps<{ note: string | null }>()</script>
<template><aside class="news">newsletter {{ note === null ? 'null' : note }}</aside></template>
<style scoped>.news { color: rgb(9, 9, 9); }</style>
