<script setup lang="ts">
import { ref, watch } from 'vue'
import { RequestResult } from '@/shared/request'
import apexchart from 'vue3-apexcharts'
import senderRequest from '@/shared/request'
import {
  format,
  startOfDay,
  eachDayOfInterval,
  endOfDay,
  subDays,
} from 'date-fns'
import { ru } from 'date-fns/locale'
import formatUtils from '@/shared/format.utils'
import AnalyticsCollectionModal from '@/views/components/shop/AnalyticsCollection.vue'

const { formatNumber } = formatUtils()

import { themeConfig } from '@themeConfig'
import { IShopOfferPlan } from '@/shared/shop/shop'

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
const isOpenAnalyticsCollectionModal = ref<InstanceType<
  typeof AnalyticsCollectionModal
> | null>(null)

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
    stacked: true,
    toolbar: {
      show: false,
    },
  },
  fill: {
    type: 'solid',
  },
  stroke: {
    curve: 'smooth',
    width: 3,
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
  yaxis: {
    labels: {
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
  legend: {
    position: 'bottom',
    labels: {
      colors: theme.value === 'dark' ? '#FFF' : '#000',
    },
  },
  series: series.value,
})

const props = defineProps<{
  shopId: number | null
  offerPlan: IShopOfferPlan | null
}>()

const { sendGet } = senderRequest()

const chartRef: any = ref(null)

watch(theme, (newTheme) => {
  chartOptions.value.tooltip.theme = newTheme
  chartOptions.value.xaxis.labels.style.colors =
    newTheme === 'dark' ? '#FFF' : '#000'
  chartOptions.value.yaxis.labels.style.colors =
    newTheme === 'dark' ? '#FFF' : '#000'

  chartOptions.value.tooltip.theme = newTheme

  if (chartRef.value) {
    chartRef.value.updateOptions({
      ...chartOptions.value,
      series: series.value,
    })
  }
})

const statusMapping = {
  ACCEPTED_BY_MERCHANT: { label: 'Принятые', color: '#3399ff' }, // Medium-Light Blue
  APPROVED_BY_BANK: { label: 'Принятые', color: '#3399ff' }, // Medium-Light Blue
  CANCELLING: { label: 'В процессе отмены', color: '#FFBF00' }, // Medium-Light Yellow
  COMPLETED: { label: 'Завершенные', color: '#4caf50' }, // Medium Green
  CANCELLED: { label: 'Отмененные', color: '#ff6666' }, // Medium-Light Red
}

const groupSalesData = (salesData: any) => {
  const now = new Date()
  let groupedData = new Map()
  let categories: any[] = []

  if (selected.value === 'today' || selected.value === 'yesterday') {
    categories = Array.from(
      { length: 24 },
      (_, i) => `${String(i).padStart(2, '0')}:00`,
    )
  } else if (selected.value === 'week') {
    const weekStart = startOfDay(subDays(now, 6))
    const weekEnd = endOfDay(now)
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd })
    categories = days.map((day) => {
      const formattedDay = format(day, 'EEEE', { locale: ru })
      return formattedDay.charAt(0).toUpperCase() + formattedDay.slice(1)
    })
  } else if (selected.value === 'month') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    categories = Array.from({ length: endOfMonth.getDate() }, (_, i) =>
      format(new Date(startOfMonth.setDate(i + 1)), 'd MMMM', { locale: ru }),
    )
  }

  categories.forEach((category) => groupedData.set(category, {}))

  salesData.forEach((order: any) => {
    const orderDate = new Date(order.creation_date)
    let category = ''

    if (selected.value === 'today' || selected.value === 'yesterday') {
      category = format(orderDate, 'HH:00')
    } else if (selected.value === 'week') {
      category = format(orderDate, 'EEEE', { locale: ru })
      category = category.charAt(0).toUpperCase() + category.slice(1)
    } else if (selected.value === 'month') {
      category = format(orderDate, 'd MMMM', { locale: ru })
    }

    if (groupedData.has(category)) {
      const categoryData = groupedData.get(category)
      if (!categoryData) return

      let mappedStatus = statusMapping[order.status]?.label || order.status

      if (!categoryData[mappedStatus]) {
        categoryData[mappedStatus] = 0
      }
      categoryData[mappedStatus] += 1
    }
  })

  const seriesData: any[] = []
  const uniqueLabels = new Set(Object.values(statusMapping).map((s) => s.label))

  uniqueLabels.forEach((label) => {
    seriesData.push({
      name: label,
      data: categories.map(
        (category) => groupedData.get(category)?.[label] || 0,
      ),
      color:
        Object.values(statusMapping).find((s) => s.label === label)?.color ||
        '#ccc',
    })
  })

  series.value = seriesData
  chartOptions.value.xaxis.categories = categories

  if (chartRef.value) {
    chartRef.value.updateOptions({
      xaxis: { categories },
      series: series.value,
    })
  }
}

const openAnalyticsCollectionModal = async () => {
  if (isOpenAnalyticsCollectionModal.value) {
    isOpenAnalyticsCollectionModal.value.openDialog()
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

const getOfferPlanText = (): string => {
  const text =
    props.offerPlan?.isSeen === false
      ? 'Подборка товаров (новая)'
      : 'Подборка товаров'

  return text
}
</script>

<template>
  <div class="d-flex pa-6 flex-column">
    <div class="pb-3 d-flex justify-space-between">
      <VBtnToggle
        variant="outlined"
        density="compact"
        class="auth-bg overflow-x-auto flex-nowrap"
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
      <VBtn
        v-if="props.offerPlan"
        size="small"
        :color="props.offerPlan?.isSeen === false ? 'success' : 'secondary'"
        variant="flat"
        class="ml-4"
        :class="props.offerPlan?.isSeen === false ? 'pulse-btn-success' : ''"
        @click="openAnalyticsCollectionModal"
      >
        {{ getOfferPlanText() }}
      </VBtn>
    </div>
    <VRow v-if="isPreloaderStats == false">
      <VCol cols="12" sm="6" md="2">
        <VCard
          class="pa-2 d-flex flex-column align-center text-center rounded-lg elevation-5 border-sm"
        >
          <VCardTitle class="d-flex align-center justify-center gap-2 text-h6">
            <VIcon size="28" class="animate-icon">mdi-currency-usd</VIcon>
            <span>Оборот</span>
            <VSpacer />
          </VCardTitle>
          <VCardText class="mt-3">
            <div class="text-h5 font-weight-bold animate-text">
              {{ formatNumber(turnover) }} ₸
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="pa-2 d-flex flex-column align-center text-center rounded-lg elevation-5 border-sm"
        >
          <VCardTitle class="d-flex align-center justify-center gap-2 text-h6">
            <VIcon size="28" class="animate-icon">mdi-cart-outline</VIcon>
            <span>Продажи</span>
            <VSpacer />
          </VCardTitle>
          <VCardText class="mt-3">
            <div class="text-h5 font-weight-bold animate-text">
              {{ ordersNumber || 0 }}
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="pa-2 d-flex flex-column align-center text-center rounded-lg elevation-5 border-sm"
        >
          <VCardTitle class="d-flex align-center justify-center gap-2 text-h6">
            <VIcon size="28" class="animate-icon">mdi-basket-outline</VIcon>
            <span>Доставка</span>
            <VSpacer />
          </VCardTitle>
          <VCardText class="mt-3">
            <div class="text-h5 font-weight-bold animate-text">
              {{ deliveringOrders || 0 }}
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="pa-2 d-flex flex-column align-center text-center rounded-lg elevation-5 border-sm"
        >
          <VCardTitle class="d-flex align-center justify-center gap-2 text-h6">
            <VIcon size="28" class="animate-icon">mdi-map-marker-outline</VIcon>
            <span>Топ город</span>
          </VCardTitle>

          <VCardText class="mt-3">
            <div class="text-h5 font-weight-bold animate-text">
              {{ topCity || '-' }}
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="pa-2 d-flex flex-column align-center text-center rounded-lg elevation-5 border-sm"
        >
          <VCardTitle class="d-flex align-center justify-center gap-2 text-h6">
            <VIcon
              size="30"
              class="transition-transform hover:scale-110 text-red-lighten-2 animate-icon"
            >
              mdi-cart-remove
            </VIcon>
            <span class="font-weight-medium text-high-emphasis">Отменено</span>
          </VCardTitle>

          <VCardText class="mt-3">
            <div class="text-h5 font-weight-bold text-error">
              {{ formatNumber(cancelledOrders) }} ₸
            </div>
          </VCardText>
        </VCard>
      </VCol>

      <VCol cols="12" sm="6" md="2">
        <VCard
          class="pa-2 d-flex flex-column align-center text-center rounded-lg elevation-5 border-sm"
        >
          <VCardTitle class="d-flex align-center justify-center gap-2 text-h6">
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              Чтобы получать более правильные цифры <br />
              укажите закупочную цену на всех товарах <br />
            </VTooltip>
            <VIcon size="28" class="animate-icon">mdi-cash-multiple</VIcon>
            <span>Маржа</span>
          </VCardTitle>

          <VCardText class="mt-3">
            <div class="text-h5 font-weight-bold animate-text">
              {{ formatNumber(totalMargin) }} ₸
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
    <div id="chart">
      <apexchart
        ref="chartRef"
        type="area"
        height="350"
        :options="chartOptions"
        :series="series"
      />
    </div>
    <AnalyticsCollectionModal
      ref="isOpenAnalyticsCollectionModal"
      :offer-plan="props.offerPlan"
    />
  </div>
</template>

<style scoped lang="scss">
.animate-icon {
  transition: transform 0.3s ease-in-out;
}
.animate-icon:hover {
  transform: scale(1.1);
}

.animate-text {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
