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
const ContactForm = () =>
  import("@/components/forms/ContactForm.vue")
    .then((x) => x.default)
    .catch((err) => {
      console.error(
        "Error while attempting to dynamically import component ContactForm at @/components/forms/ContactForm.vue",
        err
      );
      throw err;
    });

export default defineComponent({
  name: "contact-page",
  components: {
    Hero: defineAsyncComponent(Hero),
    ContactForm: defineAsyncComponent(ContactForm),
  },
});
</script>