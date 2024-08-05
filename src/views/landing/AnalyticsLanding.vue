<script setup lang="ts">
import LandingHeader from '@/views/landing/components/LandingHeader.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import LaptopScreen from '@/views/landing/components/analytics/LaptopScreen.vue'
import About from '@/views/landing/components/analytics/About.vue'

</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <LandingHeader />
    <LaptopScreen />
    <About />

    <div
      class="layout-page-content"
    >
    </div>
    <LandingFooter />
  </div>
</template>

<route lang="yaml">
meta:
  layout: analytics
</route>
