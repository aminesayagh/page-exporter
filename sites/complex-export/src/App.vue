<script setup lang="ts">
import { useSession } from '@/stores/session'
const s = useSession()
</script>
<template>
  <header class="site-header"><RouterLink to="/">Shop</RouterLink>
    <button class="login" @click="s.role = 'admin'">{{ s.role }}</button><button class="lang" @click="s.locale = 'fr'">{{ s.locale }}</button></header>
  <main><RouterView /></main>
  <footer>footer</footer>
</template>
