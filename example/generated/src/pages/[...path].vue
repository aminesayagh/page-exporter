<template>
  <section class="component">
    <RichText id="RichText" text="Page not found"></RichText>
  </section>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import { useHead } from "@unhead/vue";

definePage({
  name: "not-found",
});
useHead({
  title: "Not found",
});
</script>
