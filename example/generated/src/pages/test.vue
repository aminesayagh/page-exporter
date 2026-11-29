<template>
  <template v-if="experiment === 'a'">
    <section class="component">
      <RichText id="RichText" text="A"></RichText>
    </section>
  </template>

  <template v-if="experiment === 'b'">
    <section class="component">
      <RichText id="RichText" text="B"></RichText>
    </section>
  </template>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import { useExperiment } from "@/composables/page";

definePage({
  name: "ab",
});
const experiment = useExperiment();
</script>
