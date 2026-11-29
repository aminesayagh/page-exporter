<template>
  <template v-if="langType === 'en-product'">
    <section class="component">
      <ProductDetail
        id="ProductDetail"
        currency="USD"
        :productId="route.params.id"
      ></ProductDetail>
    </section>
  </template>

  <template v-if="langType === 'fr-product'">
    <section class="component">
      <ProductDetail
        id="ProductDetail"
        currency="EUR"
        :productId="route.params.id"
      ></ProductDetail>
    </section>
    <section class="component">
      <RichText id="RichText" text="Livraison"></RichText>
    </section>
  </template>

  <template v-if="langType === 'en-category' || langType === 'fr-category'">
    <section class="component">
      <Hero id="Hero" title="List" :count="2"></Hero>
    </section>
  </template>
</template>

<script setup>
import ProductDetail from "@/components/sections/ProductDetail.vue";
import RichText from "@/components/sections/RichText.vue";
import Hero from "@/components/sections/Hero.vue";
import { useRoute } from "vue-router";
import { useLangType } from "@/composables/page";

definePage({
  name: "intl",
});
const route = useRoute();
const langType = useLangType();
</script>
