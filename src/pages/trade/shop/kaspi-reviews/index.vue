<script setup lang="ts">
import DefaultKaspiReview from '@/views/components/kaspi-reviews/default.vue'
import AdminKaspiReview from '@/views/components/kaspi-reviews/admin.vue'

const localUserData = localStorage.getItem('userData')
const userData = localUserData ? JSON.parse(localUserData) : null
</script>

<template>
  <div
    v-if="
      userData.role === 'SUPERADMIN' ||
      userData.role === 'ADMIN' ||
      userData.role === 'MANAGER'
    "
  >
    <AdminKaspiReview />
  </div>
  <div v-else>
    <DefaultKaspiReview />
  </div>
</template>

<route lang="yaml">
meta:
  action: KaspiReviews
  subject: Reviews
</route>

<style scoped lang="scss"></style>
