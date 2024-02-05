<script setup lang="ts">
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import PartnerPlanModuleList from '@/views/plan/PartnerPlanModuleList.vue'
import CompanyInfo from '@/views/components/partner/CompanyInfo.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const { formatNumber } = formatUtils()

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(false)
const historyList = ref([])

const fetchHistory = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('general/partner-plan-payment/get-history', {})

  if (requestStatus)
    historyList.value = data

  isPreloader.value = false
}

fetchHistory()
</script>

<template>
  <div>
    <div class="text-center mb-8">
      <h5 class="text-h5 pricing-title mb-1">
        Подключенные модули
      </h5>
      <p class="mb-0 text-secondary">
        Подключайте и платите только за необходимые модули.<br>
        Вы можете временно заморозить модуль которым не пользуетесь.
      </p>
    </div>
    <VRow>
      <VCol
        cols="12"
        md="4"
      >
        <VRow>
          <VCol
            cols="12"
            md="12"
          >
            <VCard>
              <VCardText>
                <h6 class="text-lg text-no-wrap font-weight-semibold">
                  Оплата
                </h6>
                <CompanyInfo />
              </VCardText>
            </VCard>
          </VCol>
          <VCol
            cols="12"
            md="12"
          >
            <VCard>
              <VCardText>
                <h6 class="text-lg text-no-wrap font-weight-semibold">
                  История списаний
                </h6>
                <div
                  v-if="historyList.length > 0"
                  class="text-sm"
                >
                  <p class="text-secondary mt-1">
                    Последние 10 записей
                  </p>
                  <div
                    v-for="(item, index) in historyList"
                    :key="index"
                    class="d-flex justify-space-between mt-1"
                  >
                    <DateFormat :date="item.created" />
                    <span>{{ formatNumber(item.sum) }} ₸</span>
                  </div>
                </div>
                <div
                  v-else
                  class="text-sm text-secondary mt-2"
                >
                  История отсутствует
                </div>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </VCol>

      <VCol
        cols="12"
        md="8"
      >
        <PartnerPlanModuleList />
      </VCol>
    </VRow>
  </div>
</template>

<style lang="scss">
.page-pricing-free-trial-banner-bg {
  /* stylelint-disable-next-line color-function-notation */
  background-color: rgba(var(--v-theme-primary), var(--v-selected-opacity));
}

@media screen and (min-width: 960px) {
  .free-trial-illustrator {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 10%;
  }
}

@media screen and (max-width: 959px) {
  .free-trial-illustrator {
    position: relative;
    inset-block-end: -11px;
  }
}
</style>

<route lang="yaml">
meta:
  notRequirePermission: true
</route>

