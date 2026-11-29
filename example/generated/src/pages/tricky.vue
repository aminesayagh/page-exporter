<template>
  <section class="component">
    <RichText
      id="RichText"
      text="&quot;double&quot; 'single' & <b> {{ 1 + 1 }} `tick` ${x} \ é 漢
line2"
    ></RichText>
  </section>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";

definePage({
  name: "tricky",
});
</script>
