<template>
  <section class="component">
    <ProductDetail
      id="ProductDetail"
      currency="EUR"
      :productId="route.params.id"
    ></ProductDetail>
  </section>
</template>

<script setup>
import ProductDetail from "@/components/sections/ProductDetail.vue";
import { useRoute } from "vue-router";
import { useProductTitle } from "@/composables/page";
import { useHead } from "@unhead/vue";

definePage({
  name: "product",
});
const route = useRoute();
const productTitle = useProductTitle();
useHead({
  title: productTitle,
});
</script>
