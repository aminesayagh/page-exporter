<script setup lang="ts">defineProps<{ text: string }>()</script>
<template><p class="rich">{{ text }}</p></template>
<style scoped>.rich { color: rgb(40, 40, 40); }</style>
