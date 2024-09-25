<script setup lang="ts">
import { RequestResult } from '@/shared/request'
import apexchart from 'vue3-apexcharts'
import senderRequest from '@/shared/request'

const selected = ref('today')

const turnover = ref()
const ordersNumber = ref()
const deliveringOrders = ref()
const topCity = ref()
const cancelledOrders = ref()
const isPreloaderStats = ref(true)

const props = defineProps<{
  shopId: number | null
}>()

const { sendGet, sendPost } = senderRequest()

const getStats = async () => {
  if (props.shopId !== null) {
    isPreloaderStats.value = true
    const { requestStatus, data } = <RequestResult>(
      await sendGet('order/get-stats', {
        shopId: props.shopId,
        period: selected.value,
      })
    )

    if (data) {
      turnover.value = data.turnover || 0
      ordersNumber.value = data.totalOrders || 0
      topCity.value = data.topCity || 'Нет'
      deliveringOrders.value = data.delivering || 0
      cancelledOrders.value = data.cancelled || 0
    }
    isPreloaderStats.value = false
  }
}

watch(
  () => props.shopId,
  (newShopId) => {
    if (newShopId !== null) {
      getStats()
    }
  },
  { immediate: true },
)

watch(selected, () => {
  getStats()
})

const series = ref([
  {
    name: 'Колво проданного товара',
    data: [1991, 1992, 1993, 1994, 1995, 1996, 1997], // Replace with series.monthDataSeries1.prices
  },
])

const chartOptions = ref({
  locales: [
    {
      name: 'ru',
    },
  ],
  chart: {
    id: 'vuechart-example',
  },
  xaxis: {
    categories: ['Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  },
  series: [
    {
      name: 'series-1',
      data: [30, 40, 35, 50, 49, 60, 70, 91],
    },
  ],
})
</script>

<template>
  <div class="pa-6">
    <VBtnToggle
      variant="outlined"
      density="compact"
      class="auth-bg"
      divided
      color="primary"
      v-model="selected"
      mandatory
    >
      <VBtn value="today">Сегодня</VBtn>
      <VBtn value="yesterday">Вчера</VBtn>
      <VBtn value="week">Неделя</VBtn>
      <VBtn value="month">Месяц</VBtn>
    </VBtnToggle>
  </div>
  <div class="d-flex pa-6">
    <VRow v-if="isPreloaderStats == false">
      <!-- <VCol cols="12" sm="6" md="4">
        <VCard class="profit-card">
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-currency-usd</VIcon>Прибыль
            </div>
            <VSpacer />
            <VIcon>mdi-dots-vertical</VIcon>
          </VCardTitle>
          <VCardSubtitle>
            <div class="text-2xl font-semibold">₸ 2 345 678</div>
            <p class="text-xl font-semibold text-success mt-2">↗ 14.4%</p>
          </VCardSubtitle>
        </VCard>
      </VCol> -->

      <VCol cols="12" sm="6" md="4">
        <VCard class="turnover-card">
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-currency-usd</VIcon>Оборот
            </div>
            <VSpacer />
            <!-- <VIcon>mdi-dots-vertical</VIcon> -->
          </VCardTitle>
          <VCardSubtitle>
            <div class="text-2xl font-semibold">₸ {{ turnover }}</div>
            <p class="text-xl font-semibold text-success mt-2">↗ 11.4%</p>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="4">
        <VCard class="sales-card">
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-cart-outline</VIcon>Продажи
            </div>
            <VSpacer />
            <!-- <VIcon>mdi-dots-vertical</VIcon> -->
          </VCardTitle>
          <VCardSubtitle>
            <div class="text-2xl font-semibold">{{ ordersNumber }}</div>
            <p class="text-xl font-semibold text-success mt-2">↗ 1.4%</p>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="4">
        <VCard class="average-day-card">
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-basket-outline</VIcon>Ожидают доставки
            </div>
            <VSpacer />
            <!-- <VIcon>mdi-dots-vertical</VIcon> -->
          </VCardTitle>
          <VCardSubtitle>
            <div class="text-2xl font-semibold">{{ deliveringOrders }}</div>
            <p class="text-xl font-semibold text-success mt-2">↗ 3.4%</p>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="4">
        <VCard class="top-city-card">
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-map-marker-outline</VIcon>Топ город
            </div>
            <VSpacer />
            <!-- <VIcon>mdi-dots-vertical</VIcon> -->
          </VCardTitle>
          <VCardSubtitle>
            <div class="text-2xl font-semibold">{{ topCity }}</div>
            <p class="text-xl font-semibold text-success mt-2">↗ 0.4%</p>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="4">
        <VCard class="return-card">
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-cart-remove</VIcon>Отменено
            </div>
            <VSpacer />
            <!-- <VIcon>mdi-dots-vertical</VIcon> -->
          </VCardTitle>
          <VCardSubtitle>
            <div class="text-2xl font-semibold">₸ {{ cancelledOrders }}</div>
            <p class="text-xl font-semibold text-error mt-2">↘ 3.4%</p>
          </VCardSubtitle>
        </VCard>
      </VCol>
    </VRow>
    <div v-else class="d-flex w-100 justify-center">
      <VProgressCircular indeterminate />
    </div>
  </div>
  <VCardTitle class="pa-6">Статистика</VCardTitle>
  <div id="chart" class="pa-2">
    <apexchart
      type="area"
      height="350"
      :options="chartOptions"
      :series="series"
    ></apexchart>
  </div>
</template>

<style scoped lang="scss">
.borderer {
  border-radius: 8px !important;
}
</style>
