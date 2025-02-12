<script setup lang="ts">
import BlockMain from '@/views/landing/blocks-halyk/BlockMain.vue'
import LandingHeader from '@/views/landing/components/LandingHeader.vue'
import BlockTeam from '@/views/landing/blocks/BlockTeam.vue'
import BlockWork from '@/views/landing/blocks/BlockWork.vue'
import BlockFaq from '@/views/landing/blocks/BlockFaq.vue'
import HalykWhyWe from '@/views/landing/blocks-halyk/HalykWhyWe.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import BlockBeginners from '@/views/landing/blocks/BlockBeginners.vue'
import BlockTariffs from '@/views/landing/blocks/BlockTariffs.vue'
import BlockReview from '@/views/landing/blocks/BlockReview.vue'

</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <LandingHeader />

    <BlockMain />
    <div class="layout-page-content">
      <HalykWhyWe />
      <VDivider class="mt-16" />
      <BlockWork />
      <VDivider class="mt-16" />
      <BlockReview />
      <VDivider class="mt-16" />
      <BlockTariffs />
      <VDivider class="mt-16" />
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
