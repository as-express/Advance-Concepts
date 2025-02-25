<script lang="ts" setup>
import DashboardCompany from '@/views/dashboard/DashboardCompany.vue'
import DashboardHelp from '@/views/dashboard/DashboardHelp.vue'
import DashboardSuggestions from '@/views/dashboard/DashboardSuggestions.vue'
import DashboardOrdersCountStatistics from '@/views/dashboard/DashboardOrdersCountStatistics.vue'
import DashboardOrdersSumStatistics from '@/views/dashboard/DashboardOrdersSumStatistics.vue'
import DashboardProductsStatusStatistics from '../DashboardProductsStatusStatistics.vue'
import senderRequest, { RequestResult } from '@/shared/request'
import { useTradeProductStore } from '@/shared/TradeProduct/TradeProductStore'
import { getLocalStorageArrayJSON } from '@/shared/auth/service'

const { sendGet } = senderRequest()
const store = useTradeProductStore()
const accounts = ref(getLocalStorageArrayJSON('multipleAccounts'))
const chartAccess = ref(accounts.value.some((account: any) => 
  ['SUPERADMIN', 'ADMIN', 'MANAGER'].includes(account.role)
));

const fetchList = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list', {})
  )

  if (data) {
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
    <VCol cols="12" md="6">
      <DashboardCompany />
    </VCol>
    <VCol cols="12" md="6">
      <DashboardHelp />
    </VCol>
    <!-- <VCol cols="12" md="12">
      <WidgetPositionStat />
    </VCol> -->
  </VRow>
  <VRow>
    <VCol cols="12" md="6">
      <DashboardOrdersCountStatistics v-if="chartAccess && store.shops?.length" :shops="store.shops"/>
    </VCol>
    <VCol cols="12" md="6">
      <DashboardOrdersSumStatistics v-if="chartAccess && store.shops?.length" :shops="store.shops"/>
    </VCol>
  </VRow>

  <VRow>
    <VCol cols="12" md="6">
      <DashboardProductsStatusStatistics v-if="chartAccess && store.shops?.length" status="COMPLETED" :shops="store.shops"/>
    </VCol>
    <VCol cols="12" md="6">
      <DashboardProductsStatusStatistics v-if="chartAccess && store.shops?.length" status="CANCELLED" :shops="store.shops"/>
    </VCol>
  </VRow>
  <VRow>
    <VCol cols="12" md="6">
      <!-- <WidgetOrderStat /> -->
      <DashboardSuggestions />
    </VCol>
    <VCol cols="12" md="6">
      <!-- <DashboardNews /> -->
    </VCol>
  </VRow>
</template>
