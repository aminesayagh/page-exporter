<template>
  <template v-if="role === 'guest'">
    <section class="component">
      <RichText id="RichText" text="Please log in"></RichText>
    </section>
  </template>

  <template v-if="role === 'admin'">
    <section class="component">
      <Hero id="Hero" title="Admin" :count="7"></Hero>
    </section>
  </template>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import Hero from "@/components/sections/Hero.vue";
import { useRole } from "@/composables/page";

definePage({
  name: "dashboard",
});
const role = useRole();
</script>
