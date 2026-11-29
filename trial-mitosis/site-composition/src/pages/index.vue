<template>
  <section class="component">
    <Hero id="Hero" title='Say "hi" & <welcome>' :count="3" :dark="true"></Hero>
  </section>
  <section class="component">
    <RichText id="RichText" text="First block"></RichText>
  </section>
  <section class="component">
    <RichText id="RichText" text="Second block"></RichText>
  </section>
</template>

<script setup>
import Hero from "@/components/sections/Hero.vue";
import RichText from "@/components/sections/RichText.vue";
</script>