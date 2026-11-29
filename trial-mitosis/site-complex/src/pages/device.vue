<template>
  <template v-if="device === 'desktop'">
    <section class="component">
      <RichText id="RichText" text="Desktop"></RichText>
    </section>
  </template>

  <template v-if="device === 'mobile'">
    <section class="component">
      <RichText id="RichText" text="Mobile"></RichText>
    </section>
  </template>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import { useDevice } from "@/composables/page";

definePage({
  name: "device",
});
const device = useDevice();
</script>
