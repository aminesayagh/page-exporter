<script setup lang="ts">
import { useRole } from '@/composables/page'
import { defineAsyncComponent } from 'vue'

definePage({ name: 'dashboard' })

const role = useRole()
const GuestLayout = defineAsyncComponent(() => import('@/layouts/dashboard.guest.vue'))
const AdminLayout = defineAsyncComponent(() => import('@/layouts/dashboard.admin.vue'))
</script>

<template>
  <GuestLayout v-if="role === 'guest'" />
  <AdminLayout v-else-if="role === 'admin'" />
</template>
