<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import congoImg from '@/assets/images/illustrations/congo-illustration.png'

const {
  sendGet,
} = senderRequest()

const { formatNumber } = formatUtils()

const preloader = ref(true)
const partnerBalance = ref(null)
const userData = JSON.parse(localStorage.getItem('userData') || 'null')

const fetch = async () => {
  preloader.value = true

  const res = <RequestResult> await sendGet('partner/get-balance', {})
  if (res.requestStatus) {
    const { balance } = res.data

    partnerBalance.value = balance
  }
  preloader.value = false
}

// fetch()
</script>

<template>
  <VCard>
    <VRow no-gutters>
      <VCol
        cols="12"
        md="7"
      >
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            Прокси центр
          </h6>
        </VCardText>
      </VCol>
      <VDivider vertical />
      <VCol
        cols="12"
        md="5"
      >
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            Оборот
          </h6>
          <div class="mt-4">
            <div>
              <span class="text-h5 text-success">14 289 000 ₸</span>
            </div>
            <VBtn
              class="mt-3"
              variant="tonal"
              size="small"
            >
              Смотреть отчёт
            </VBtn>
          </div>
        </VCardText>
      </VCol>
      <VDivider />
      <VCol
        cols="12"
        md="12"
      >
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            Наша миссия
          </h6>
          <p class="mb-0 mt-1">Дать полнофункциональное решение в сфере онлайн продаж.</p>
        </VCardText>
      </VCol>
    </VRow>
  </VCard>
</template>

<style lang="scss" scoped>
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}
</style>
