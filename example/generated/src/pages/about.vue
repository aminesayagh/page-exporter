<template>
  <div class="narrow"><RichText id="RichText" text="About us"></RichText></div>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import { useHead } from "@unhead/vue";

definePage({
  name: "about",
  alias: ["/about-us"],
});
useHead({
  title: "About",
});
</script>
