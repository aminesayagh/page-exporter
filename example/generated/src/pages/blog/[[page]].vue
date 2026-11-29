<template>
  <section class="component">
    <RichText id="RichText" :text="route.params.page"></RichText>
  </section>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import { useRoute } from "vue-router";

definePage({
  name: "blog",
});
const route = useRoute();
</script>
