<template>
  <section class="component">
    <Hero id="Hero" title="Contact us" :count="1"></Hero>
  </section>
  <section class="component">
    <ContactForm
      id="ContactForm"
      category="forms"
      :fields="[
        {
          name: 'email',
          required: true,
        },
        {
          name: 'message',
          required: false,
        },
      ]"
    ></ContactForm>
  </section>
</template>

<script setup>
import Hero from "@/components/sections/Hero.vue";
import ContactForm from "@/components/forms/ContactForm.vue";
import { useHead } from "@unhead/vue";

definePage({
  name: "contact",
});
useHead({
  title: "Contact",
});
</script>
