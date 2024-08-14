<script setup lang="ts">
import KaspiReviewsHeader from '@/views/landing/components/kaspi-reviews/KaspiReviewsHeader.vue'
import KaspiReviews from '@/views/landing/components/kaspi-reviews/KaspiReviews.vue'
import About from '@/views/landing/components/kaspi-reviews/About.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import BeforeAfterReviews from './components/kaspi-reviews/Before&AfterReviews.vue'
import BlockTeam from '@/views/landing/blocks/BlockTeam.vue'
import Contacts from '@/views/landing/components/kaspi-reviews/Contacts.vue'
</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <KaspiReviewsHeader />
    <KaspiReviews />
    <div class="layout-page-content">
      <About />
      <VDivider class="mt-16" />
      <BeforeAfterReviews />
      <VDivider class="mt-16" />
      <BlockTeam />
      <VDivider class="mt-16" />
      <Contacts />
      <VDivider class="mt-16" />
    </div>
    <LandingFooter />
  </div>
</template>

<route lang="yaml">
meta:
  layout: kaspireviews
</route>
