<script lang="ts" setup>
import welcomeImage from '@/assets/images/illustrations/girl-presents.png'
import { getUserData } from '@/app/router/utils'
import CompanyInfo from '@/views/components/partner/CompanyInfo.vue'

const userData = getUserData()
</script>

<template>
  <VCard class="d-flex flex-column fill-height">
    <VRow no-gutters class="flex-grow-1">
      <VCol cols="12" md="8" class="d-flex flex-column">
        <VOverlay
          contained
          hide-overlay="false"
          class="d-flex align-center justify-center flex-grow-1"
        >
          <VProgressCircular indeterminate color="primary" size="46" />
        </VOverlay>
        <VCardText class="flex-grow-1">
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            {{ $t('pages.dashboard.info.welcome') }}, {{ userData.name }}! 🎉
          </h6>
          <CompanyInfo />
        </VCardText>
      </VCol>
      <VCol class="d-none d-md-block border-s-sm" cols="12" md="4">
        <div class="d-flex align-end h-100 pt-2">
          <VImg :src="welcomeImage" height="200" />
        </div>
      </VCol>
    </VRow>
  </VCard>
</template>
