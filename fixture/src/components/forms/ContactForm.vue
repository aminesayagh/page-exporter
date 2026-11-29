<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
defineProps<{ fields: { name: string; required: boolean }[] }>()
const sent = ref(false)
const SuccessPanel = defineAsyncComponent(() => import('./SuccessPanel.vue'))
</script>
<template>
  <form @submit.prevent="sent = true">
    <input v-for="f in fields" :key="f.name" :name="f.name" :data-required="f.required">
    <button>Send</button>
    <SuccessPanel v-if="sent" />
  </form>
</template>
<style scoped>form { display: grid; }</style>
