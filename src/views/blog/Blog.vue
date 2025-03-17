<script setup lang="ts">
import BlogHeader from '@/views/blog/BlogHeader.vue'
import LandingFooter from '@/views/landing/components/LandingFooter.vue'
import BlogList from '@/views/blog/BlogList.vue'
</script>

<template>
    <div class="layout-wrapper layout-nav-type-horizontal layout-content-width-boxed">
        <BlogHeader />
        <div class="layout-page-content">
            <BlogList class="mt-16" />
        </div>
        <LandingFooter />
    </div>
</template>

<route lang="yaml">
meta:
  layout: blank
</route>
