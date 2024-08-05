<script setup lang="ts">
import BlockMain from '@/views/landing/blocks/BlockMain.vue'
import LandingHeader from '@/views/landing/components/LandingHeader.vue'
import BlockTeam from '@/views/landing/blocks/BlockTeam.vue'
import BlockWork from '@/views/landing/blocks/BlockWork.vue'
import BlockFaq from '@/views/landing/blocks/BlockFaq.vue'
import BlockWhyWe from '@/views/landing/blocks/BlockWhyWe.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import BlockAlso from '@/views/landing/blocks/BlockAlso.vue'
import BlockBeginners from '@/views/landing/blocks/BlockBeginners.vue'
import BlockTariffs from '@/views/landing/blocks/BlockTariffs.vue'
import BlockReview from '@/views/landing/blocks/BlockReview.vue'
import BlockLineChart from '@/views/landing/blocks/BlockLineChart.vue'
import BlockAnalytics from '@/views/landing/blocks/BlockAnalytics.vue'
import Test from '@/views/landing/blocks/Test.vue'
</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <LandingHeader />

    <BlockMain />
    <div
      class="layout-page-content"
    >
      <BlockWhyWe />
      <VDivider class="mt-16" />
      <BlockWork />
      <VDivider class="mt-16" />
      <BlockReview />
      <VDivider class="mt-16" />
      <BlockTariffs />
      <VDivider class="mt-16" />
      <BlockAnalytics />
      <VDivider class="mt-16" />
      <!-- <BlockLineChart /> -->
      <!-- <VDivider class="mt-16" /> -->
      <BlockBeginners />
      <VDivider class="mt-16" />
      <BlockTeam />
      <VDivider class="mt-16" />
      <BlockFaq />
    </div>
    <LandingFooter />
  </div>
</template>

<route lang="yaml">
meta:
  layout: blank
</route>
