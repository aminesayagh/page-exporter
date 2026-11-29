<template>
  <section class="component">
    <Hero id="Hero" title="Black Friday" :count="99"></Hero>
  </section>
</template>

<script setup>
import Hero from "@/components/sections/Hero.vue";

definePage({
  name: "black-friday",
});
</script>
