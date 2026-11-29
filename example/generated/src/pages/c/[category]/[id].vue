<template>
  <section class="component">
    <RichText id="RichText" :text="route.params.category"></RichText>
  </section>
  <section class="component">
    <ProductDetail
      id="ProductDetail"
      currency="USD"
      :productId="route.params.id"
    ></ProductDetail>
  </section>
</template>

<script setup>
import RichText from "@/components/sections/RichText.vue";
import ProductDetail from "@/components/sections/ProductDetail.vue";
import { useRoute } from "vue-router";

definePage({
  name: "in-category",
});
const route = useRoute();
</script>
