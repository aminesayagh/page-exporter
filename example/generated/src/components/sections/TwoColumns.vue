<script setup lang="ts">defineProps<{ gap: number }>()</script>
<template><div class="cols" :data-gap="gap"><slot /></div></template>
<style scoped>.cols { display: grid; }</style>
