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

<script>
import { defineAsyncComponent, defineComponent } from "vue";

const Hero = () =>
  import("@/components/sections/Hero.vue")
    .then((x) => x.default)
    .catch((err) => {
      console.error(
        "Error while attempting to dynamically import component Hero at @/components/sections/Hero.vue",
        err
      );
      throw err;
    });
const RichText = () =>
  import("@/components/sections/RichText.vue")
    .then((x) => x.default)
    .catch((err) => {
      console.error(
        "Error while attempting to dynamically import component RichText at @/components/sections/RichText.vue",
        err
      );
      throw err;
    });

export default defineComponent({
  name: "index-page",
  components: {
    Hero: defineAsyncComponent(Hero),
    RichText: defineAsyncComponent(RichText),
  },
});
</script>