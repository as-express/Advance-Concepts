<script setup lang="ts">
import Analyticsheader from '@/views/landing/components/AnalyticsHeader.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import LaptopScreen from '@/views/landing/components/analytics/LaptopScreen.vue'
import About from '@/views/landing/components/analytics/About.vue'
import BlockAnalytics from './blocks/BlockAnalytics.vue'
</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <Analyticsheader />
    <div class="layout-page-content">
      <LaptopScreen />
      <VDivider class="mt-16" />
      <About />
      <VDivider class="mt-16" />
      <BlockAnalytics />
    </div>
    <LandingFooter class="mt-20" />
  </div>
</template>

<route lang="yaml">
meta:
  layout: analytics
</route>
