<template>
  <template v-if="entityType === 'product'">
    <section class="component">
      <ProductDetail
        id="ProductDetail"
        currency="EUR"
        :productId="route.params.id"
      ></ProductDetail>
    </section>
  </template>

  <template v-if="entityType === 'category'">
    <section class="component">
      <Hero id="Hero" title="Category" :count="0"></Hero>
    </section>
    <section class="component">
      <Listing
        id="Listing"
        :sort="route.query.sort"
        :of="route.params.id"
      ></Listing>
    </section>
  </template>
</template>

<script setup>
import ProductDetail from "@/components/sections/ProductDetail.vue";
import Hero from "@/components/sections/Hero.vue";
import Listing from "@/components/sections/Listing.vue";
import { useRoute } from "vue-router";
import { useEntityType } from "@/composables/page";

definePage({
  name: "entity",
});
const route = useRoute();
const entityType = useEntityType();
</script>
