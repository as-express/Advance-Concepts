<script setup lang="ts">
import KaspiReviewsHeader from '@/views/landing/components/kaspi-reviews/KaspiReviewsHeader.vue'
import KaspiReviews from '@/views/landing/components/kaspi-reviews/KaspiReviews.vue'
import About from '@/views/landing/components/kaspi-reviews/About.vue'
</script>

<template>
  <div
    class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed"
  >
    <KaspiReviewsHeader />
    <KaspiReviews />
    <div class="layout-page-content">
      <About />
    </div>
  </div>
</template>

<route lang="yaml">
meta:
  layout: analytics
</route>
