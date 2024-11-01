<script setup lang="ts">
import { ref, watch } from 'vue'
import { RequestResult } from '@/shared/request'
import apexchart, { VueApexChartsComponent } from 'vue3-apexcharts'
import senderRequest from '@/shared/request'
import {
  format,
  isSameDay,
  startOfDay,
  eachHourOfInterval,
  eachDayOfInterval,
  endOfDay,
  subDays,
} from 'date-fns'
import { ru } from 'date-fns/locale'
import formatUtils from '@/shared/format.utils'

const { formatNumber } = formatUtils()

import { themeConfig } from '@themeConfig'

const theme = computed({
  get() {
    return themeConfig.app.theme.value
  },
  set(value: typeof themeConfig.app.theme.value) {
    themeConfig.app.theme.value = value
    localStorage.setItem(`${themeConfig.app.title}-theme`, value.toString())
  },
})

const selected = ref('today')
const turnover = ref()
const ordersNumber = ref()
const deliveringOrders = ref()
const topCity = ref()
const cancelledOrders = ref()
const totalMargin = ref()
const isPreloaderStats = ref(true)

const series = ref([
  {
    name: 'Количество проданного товара',
    data: <any>[],
    // color: '#FFF'
  },
])

const chartOptions = ref({
  chart: {
    id: 'vuechart-example',
    type: 'area',
  },
  xaxis: {
    categories: <any>[],
    labels: {
      rotate: -45,
      show: true,
      style: {
        colors: theme.value === 'dark' ? '#FFF' : '#000',
      },
    },
  },
  tooltip: {
    enabled: true,
    theme: theme.value,
  },
  series: series.value,
})

const props = defineProps<{
  shopId: number | null
}>()

const { sendGet } = senderRequest()

const chartRef = ref(null)

watch(theme, (newTheme) => {
  chartOptions.value.tooltip.theme = newTheme
  chartOptions.value.xaxis.labels.style.colors =
    newTheme === 'dark' ? '#FFF' : '#000'
  if (chartRef.value) {
    chartRef.value.updateOptions({...chartOptions.value, series: series.value})
  }
})

const groupSalesData = (salesData: any) => {
  const parsedData = salesData.map((date) => new Date(date))
  const now = new Date()
  let groupedData = []

  if (selected.value === 'today') {
    const todayStart = startOfDay(now)
    const todayEnd = endOfDay(now)
    const hours = eachHourOfInterval({ start: todayStart, end: todayEnd })

    groupedData = hours.map((hour) => ({
      hour: format(hour, 'HH:mm'),
      count: parsedData.filter(
        (date) => isSameDay(date, hour) && date.getHours() === hour.getHours(),
      ).length,
    }))
  } else if (selected.value === 'yesterday') {
    const yesterdayStart = startOfDay(subDays(now, 1))
    const yesterdayEnd = endOfDay(subDays(now, 1))
    const hours = eachHourOfInterval({
      start: yesterdayStart,
      end: yesterdayEnd,
    })

    groupedData = hours.map((hour) => ({
      hour: format(hour, 'HH:mm'),
      count: parsedData.filter(
        (date) => isSameDay(date, hour) && date.getHours() === hour.getHours(),
      ).length,
    }))
  } else if (selected.value === 'week') {
    const weekStart = startOfDay(subDays(now, 6))
    const weekEnd = endOfDay(now)
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd })

    groupedData = days.map((day) => ({
      day: format(day, 'EEEE', { locale: ru }),
      count: parsedData.filter((date) => isSameDay(date, day)).length,
    }))
  } else if (selected.value === 'month') {
    const monthStart = startOfDay(subDays(now, 30))
    const monthEnd = endOfDay(now)
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

    groupedData = daysInMonth.map((day) => ({
      date: format(day, 'd', { locale: ru }),
      month: format(day, 'MMMM', { locale: ru }),
      count: parsedData.filter((date) => isSameDay(date, day)).length,
    }))

    const chartCategories = groupedData.map(
      (item) => `${item.date} ${item.month}`,
    )

    const xCategories = chartCategories.map((category, index) =>
      index % 4 === 0 ? category : '',
    )

    const chartData = groupedData.map((item) => item.count)

    series.value[0].data = chartData

    chartOptions.value.xaxis.categories = xCategories

    if (chartRef.value) {
      chartRef.value.updateOptions({
        xaxis: {
          categories: xCategories,
        },
        series: series.value,
      })
    }
    return
  }

  const chartCategories = groupedData.map(
    (item) =>
      item[
        selected.value === 'today' || selected.value === 'yesterday'
          ? 'hour'
          : selected.value === 'week'
          ? 'day'
          : 'date'
      ],
  )

  const chartData = groupedData.map((item) => item.count)

  series.value[0].data = chartData
  chartOptions.value.xaxis.categories = chartCategories

  if (chartRef.value) {
    chartRef.value.updateOptions({
      xaxis: {
        categories: chartCategories,
      },
      series: series.value,
    })
  }
}

watch(selected, () => {
  getStats()
})

watch(
  () => props.shopId,
  (newShopId) => {
    if (newShopId !== null) {
      getStats()
    }
  },
  { immediate: true },
)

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
      totalMargin.value = data.totalMargin || 0
      groupSalesData(data.salesData)
    }
    isPreloaderStats.value = false
  }
}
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
  <div class="d-flex pa-6 flex-column">
    <VRow v-if="isPreloaderStats == false">
      <VCol cols="12" sm="6" md="2">
        <VCard
          class="turnover-card py-4 px-2 d-flex flex-column justify-space-between"
        >
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-currency-usd</VIcon>Оборот
            </div>
            <VSpacer />
          </VCardTitle>
          <VCardSubtitle class="d-flex justify-center">
            <div class="text-2xl font-semibold">₸ {{ formatNumber(turnover) }}</div>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="turnover-card py-4 px-2 d-flex flex-column justify-space-between"
        >
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-cart-outline</VIcon>Продажи
            </div>
            <VSpacer />
          </VCardTitle>
          <VCardSubtitle class="d-flex justify-center">
            <div class="text-2xl font-semibold">{{ ordersNumber }}</div>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="turnover-card py-4 px-2 d-flex flex-column justify-space-between"
        >
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-basket-outline</VIcon>Доставка
            </div>
            <VSpacer />
          </VCardTitle>
          <VCardSubtitle class="d-flex justify-center">
            <div class="text-2xl font-semibold">{{ deliveringOrders }}</div>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="turnover-card py-4 px-2 d-flex flex-column justify-space-between"
        >
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-map-marker-outline</VIcon>Топ город
            </div>
            <VSpacer />
          </VCardTitle>
          <VCardSubtitle class="d-flex justify-center">
            <div class="text-2xl font-semibold">{{ topCity }}</div>
          </VCardSubtitle>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="turnover-card py-4 px-2 d-flex flex-column justify-space-between"
        >
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VIcon left>mdi-cart-remove</VIcon>Отменено
            </div>
            <VSpacer />
          </VCardTitle>
          <VCardSubtitle class="d-flex justify-center">
            <div class="text-2xl font-semibold">₸ {{ formatNumber(cancelledOrders) }}</div>
          </VCardSubtitle>
        </VCard>
      </VCol>
      <VCol cols="12" sm="6" md="2">
        <VCard
          class="turnover-card py-4 px-2 d-flex flex-column justify-space-between"
        >
          <VCardTitle>
            <div class="d-flex align-center gap-2">
              <VTooltip
                location="top"
                transition="scale-transition"
                activator="parent"
              >
                Чтобы получать более правильные цифры <br />
                укажите закупочную цену на всех товарах <br />
              </VTooltip>
              <VIcon left>mdi-cash-multiple</VIcon>Маржа
            </div>
            <VSpacer />
          </VCardTitle>
          <VCardSubtitle class="d-flex justify-center">
            <div class="text-2xl font-semibold">₸ {{ formatNumber(totalMargin) }}</div>
          </VCardSubtitle>
        </VCard>
      </VCol>
    </VRow>
    <VCardTitle class="pa-6" />
    <div id="chart">
      <apexchart
        ref="chartRef"
        type="area"
        height="350"
        :options="chartOptions"
        :series="series"
      />
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
