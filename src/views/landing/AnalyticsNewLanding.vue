<script setup lang="ts">
import AnalyticsNewHeader from '@/views/landing/components/analytics/AnalyticsNewHeader.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import LaptopScreen from '@/views/landing/components/analytics/LaptopScreen.vue'
import About from '@/views/landing/components/analytics/About.vue'
import BlockAnalytics from './blocks/BlockAnalytics.vue'
</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <AnalyticsNewHeader />
   
    <div class="layout-page-content">
        <BlockAnalytics />
      <VDivider class="mt-16" />
      <About />
      <VDivider class="mt-16" />
    </div>
    <LaptopScreen />

    <LandingFooter class="" />
  </div>
</template>

<route lang="yaml">
meta:
  layout: analytics-new
</route>
