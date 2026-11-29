<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useHead } from '@unhead/vue'

definePage({ name: 'contact' })

const contactFormFields = [{ name: 'email', required: true }, { name: 'message', required: false }]
const Hero = defineAsyncComponent(() => import('@/components/sections/Hero.vue'))
const ContactForm = defineAsyncComponent(() => import('@/components/forms/ContactForm.vue'))

useHead({ title: 'Contact' })
</script>

<template>
  <section class="component">
    <Hero id="Hero" title="Contact us" :count="1" />
  </section>
  <section class="component">
    <ContactForm id="ContactForm" category="forms" :fields="contactFormFields" />
  </section>
</template>
