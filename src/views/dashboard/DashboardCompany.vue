<script lang="ts" setup>
import welcomeImage from '@/assets/images/illustrations/girl-presents.png'
import { getUserData } from '@/router/utils'
import CompanyInfo from '@/views/components/partner/CompanyInfo.vue'

const userData = getUserData()
</script>

<template>
  <VCard>
    <VRow
      no-gutters
    >
      <VCol
        cols="12"
        md="8"
      >
        <VOverlay
          contained
          hide-overlay="false"
          class="d-flex align-center justify-center"
        >
          <VProgressCircular
            indeterminate
            color="primary"
            size="46"
          />
        </VOverlay>
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            Добро пожаловать, {{ userData.name }}! 🎉
          </h6>
          <CompanyInfo />
        </VCardText>
      </VCol>
      <VCol
        class="d-none d-md-block border-s-sm"
        cols="12"
        md="4"
      >
        <div class="d-flex align-end h-100 pt-2">
          <VImg
            :src="welcomeImage"
            height="200"
          />
        </div>
      </VCol>
    </VRow>
  </VCard>
</template>
