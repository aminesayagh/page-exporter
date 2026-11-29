<script setup lang="ts">defineProps<{ of: string; sort?: string }>()</script>
<template><ul class="listing"><li>{{ of }} by {{ sort ?? 'default' }}</li></ul></template>
