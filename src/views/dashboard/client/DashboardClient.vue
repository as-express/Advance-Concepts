<script lang="ts" setup>
import DashboardProductsStatusStatistics from '../DashboardProductsStatusStatistics.vue'
import DashboardCompany from '@/views/dashboard/DashboardCompany.vue'
import DashboardHelp from '@/views/dashboard/DashboardHelp.vue'
import DashboardSuggestions from '@/views/dashboard/DashboardSuggestions.vue'
import DashboardOrdersCountStatistics from '@/views/dashboard/DashboardOrdersCountStatistics.vue'
import DashboardOrdersSumStatistics from '@/views/dashboard/DashboardOrdersSumStatistics.vue'
import { useTradeProductStore } from '@/shared/TradeProduct/TradeProductStore'
import senderRequest, { type RequestResult } from '@/shared/request'

const { sendGet } = senderRequest()
const store = useTradeProductStore()

const fetchList = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list', {})
  )

  if (requestStatus) {
    store.setShops(data.list)
    store.setSelectedShop(data.selectedShop)
  }
}

onMounted(async () => {
  await fetchList()
  await nextTick()
})
</script>

<template>
  <VRow>
    <VCol cols="12" md="6" class="d-flex flex-column">
      <DashboardCompany class="flex-grow-1" />
    </VCol>
    <VCol cols="12" md="6" class="d-flex flex-column">
      <DashboardHelp class="flex-grow-1" />
    </VCol>
  </VRow>
  <VRow>
    <VCol cols="12" md="6">
      <DashboardOrdersCountStatistics
        v-if="store.shops?.length"
        :shops="store.shops"
      />
    </VCol>
    <VCol cols="12" md="6">
      <DashboardOrdersSumStatistics
        v-if="store.shops?.length"
        :shops="store.shops"
      />
    </VCol>
  </VRow>

  <VRow>
    <VCol cols="12" md="6">
      <DashboardProductsStatusStatistics
        v-if="store.shops?.length"
        status="COMPLETED"
        :shops="store.shops"
      />
    </VCol>
    <VCol cols="12" md="6">
      <DashboardProductsStatusStatistics
        v-if="store.shops?.length"
        status="CANCELLED"
        :shops="store.shops"
      />
    </VCol>
  </VRow>
  <VRow>
    <VCol cols="12" md="6">
      <DashboardSuggestions />
    </VCol>
    <VCol cols="12" md="6" />
  </VRow>
</template>
