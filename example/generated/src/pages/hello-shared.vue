<template>
  <section class="component">
    <RichText
      id="RichText"
      :text="locale === 'fr' ? 'Bonjour' : 'Hello'"
    ></RichText>
  </section>

  <template v-if="locale === 'fr'">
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
  name: "hello-shared",
});
const locale = useLocale();
</script>
