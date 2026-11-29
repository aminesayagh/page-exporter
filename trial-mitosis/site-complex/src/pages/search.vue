<template>
  <section class="component">
    <Listing id="Listing" of="all" :sort="route.query.sort"></Listing>
  </section>
</template>

<script setup>
import Listing from "@/components/sections/Listing.vue";
import { useRoute } from "vue-router";

definePage({
  name: "search",
});
const route = useRoute();
</script>
