<template>
  <template v-if="locale === 'en'">
    <section class="component">
      <RichText id="RichText" text="Hello"></RichText>
    </section>
  </template>

  <template v-if="locale === 'fr'">
    <section class="component">
      <RichText id="RichText" text="Bonjour"></RichText>
    </section>
    <section class="component">
      <Hero id="Hero" title="FR" :count="1"></Hero>
    </section>
  </template>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import Hero from "@/components/sections/Hero.vue";
import { useLocale } from "@/composables/page";

definePage({
  name: "hello",
});
const locale = useLocale();
</script>
