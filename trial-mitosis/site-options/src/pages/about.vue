<template>
  <div class="narrow"><RichText id="RichText" text="About us"></RichText></div>
</template>

<script>
import { defineAsyncComponent, defineComponent } from "vue";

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
  name: "about-page",
  components: { RichText: defineAsyncComponent(RichText) },
});
</script>