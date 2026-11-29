<template>
  <section class="component">
    <PriceTable
      id="PriceTable"
      :format="formatPrice"
      :badge="Badge"
      :prices="[1, 2.5]"
    ></PriceTable>
  </section>
  <section class="component">
    <TwoColumns id="TwoColumns" :gap="4"
      ><RichText id="RichText" text="left"></RichText
      ><Hero id="Hero" title="right" :count="5"></Hero
    ></TwoColumns>
  </section>
</template>

<script setup>
import PriceTable from "@/components/sections/PriceTable.vue";
import TwoColumns from "@/components/sections/TwoColumns.vue";
import RichText from "@/components/sections/RichText.vue";
import Hero from "@/components/sections/Hero.vue";
import { formatPrice } from "@/lib/widgets";
import { Badge } from "@/lib/widgets";

definePage({
  name: "widgets",
});
</script>
