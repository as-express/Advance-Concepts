<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import ApexCharts from 'vue3-apexcharts'
import senderRequest, { type RequestResult } from '@/shared/request'
import ApiKeyModal from '@/views/trade/shop/ApiKeyModal.vue'
import { themeConfig } from '@themeConfig'

const props = defineProps<{
  status: string
  shops: []
}>()

const isPreloader = ref(true)
const selectedShop = ref(props.shops[0])
const isApikeyDialogVisible = ref(false)
const { sendGet } = senderRequest()
const selected = ref('today')
const chartRef = ref(null)
const stats = ref([])

const theme = computed({
  get() {
    return themeConfig.app.theme.value
  },
  set(value: typeof themeConfig.app.theme.value) {
    themeConfig.app.theme.value = value
    localStorage.setItem(`${themeConfig.app.title}-theme`, value.toString())
  },
})

const getStats = async () => {
  stats.value = []
  isPreloader.value = true
  if (selectedShop.value?.apiToken) {
    const { requestStatus, data } = <RequestResult>(
      await sendGet('chart-stats/get-product-stats', {
        shopId: selectedShop.value.id,
        period: selected.value,
        status: props.status,
      })
    )

    if (requestStatus && data) stats.value = data.list
  }

  isPreloader.value = false
}

onMounted(() => {
  getStats()
  nextTick()
})

watch(selectedShop, async () => {
  if (selectedShop.value?.apiToken) await getStats()
  else stats.value = []

  await nextTick()
})

watch(
  () => selected.value,
  async () => {
    if (selectedShop.value?.apiToken) await getStats()
    else stats.value = []

    await nextTick()
  },
)

watch(
  () => props.shops,
  (newShops) => {
    if (newShops.length) {
      selectedShop.value = newShops[0]
    }
  },
  { immediate: true },
)

const groupedData = computed(() => {
  if (!stats.value) return []

  const result = stats.value.reduce((acc, curr) => {
    const key = curr.product_id

    if (!acc[key]) {
      acc[key] = {
        id: key,
        totalPrice: 0,
        name: curr.product_name,
        count: 0,
        price: 0,
      }
    }

    acc[key].totalPrice = curr.total_price
    acc[key].count = curr.total_quantity
    acc[key].price = curr.base_price
    return acc
  }, {} as Record<string, { id: number; totalPrice: number; name: string; count: number; price: number }>)

  return Object.values(result).sort(
    (a, b) => parseInt(b.totalPrice) - parseInt(a.totalPrice),
  )
})

const apexOptions = computed(() => ({
  chart: {
    type: 'bar',
    height: 350,
    stacked: true,
    toolbar: { show: false },
  },
  colors: [props.status === 'COMPLETED' ? '#00E396' : '#FF4560'],
  plotOptions: {
    bar: { horizontal: true, stacked: false },
  },
  dataLabels: {
    enabled: true,
    style: { colors: [theme.value === 'dark' ? '#FFF' : '#000'] },
    formatter: (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₸`,
  },
  xaxis: {
    categories: groupedData.value.map((item) => item.id),
    tickAmount: 3,
    labels: {
      style: { colors: theme.value === 'dark' ? '#FFF' : '#000' },
      formatter: (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₸`,
    },
  },
  yaxis: {
    labels: {
      show: true,
      style: { colors: theme.value === 'dark' ? '#FFF' : '#000' },
    },
  },
  legend: {
    position: 'top',
    labels: { colors: theme.value === 'dark' ? '#FFF' : '#000' },
  },
  tooltip: {
    enabled: true,
    theme: theme.value,
    followCursor: true, // Disable follow cursor to control positioning manually
    fixed: {
      enabled: true,
      position: 'topRight',
      offsetX: 0,
      offsetY: 0,
    },
    y: {
      formatter: (value, { dataPointIndex }) => {
        const item = groupedData.value[dataPointIndex]
        return item
          ? `Название: ${item.name} <br> Цена: ${new Intl.NumberFormat(
              'ru-RU',
            ).format(item.price)} ₸ <br> Кол-во: ${
              item.count
            } <br> Итог: ${new Intl.NumberFormat('ru-RU').format(
              item.totalPrice,
            )}`
          : value
      },
    },
  },
}))

const apexSeries = computed(() => [
  {
    name: '',
    data: groupedData.value.map((item) => item.totalPrice),
  },
])

watch(theme, (newTheme) => {
  const newColor = newTheme === 'dark' ? '#FFF' : '#000'

  apexOptions.value.xaxis.labels.style.colors = newColor
  apexOptions.value.yaxis.labels.style.colors = newColor

  apexOptions.value.tooltip.theme = newTheme

  if (chartRef.value) {
    chartRef.value.updateOptions({
      ...apexOptions.value,
      series: apexSeries.value,
    })
  }
})
</script>

<template>
  <VCard>
    <div class="pa-6">
      <VBtnToggle
        v-model="selectedShop"
        variant="outlined"
        density="compact"
        class="auto bg d-flex justify-center flex-wrap mb-3"
        divided
        color="primary"
        mandatory
      >
        <template v-for="(shop, key) in props.shops" :key="key">
          <VBtn class="auth-bg" :value="shop">{{ shop.name }}</VBtn>
        </template>
      </VBtnToggle>
      <div class="d-flex justify-center pb-3 text-h5">
        Топ по {{ props.status === 'COMPLETED' ? 'выручке' : 'отказам' }}
      </div>
      <VBtnToggle
        v-model="selected"
        variant="outlined"
        density="compact"
        class="overflow-x-auto flex-nowrap d-flex justify-center"
        divided
        color="primary"
        mandatory
      >
        <VBtn class="auth-bg" border="sm" value="yesterday">Вчера</VBtn>
        <VBtn class="auth-bg" border="sm" value="today">Сегодня</VBtn>
        <VBtn class="auth-bg" border="sm" value="week">Неделя</VBtn>
        <VBtn class="auth-bg" border="sm" value="month">Месяц</VBtn>
        <VBtn class="auth-bg" border="sm" value="year">Год</VBtn>
      </VBtnToggle>
    </div>
    <ApexCharts
      v-if="stats.length"
      ref="chartRef"
      class="chart-height"
      type="bar"
      :options="apexOptions"
      :series="apexSeries"
      height="350px"
    />
    <div v-else-if="!selectedShop.apiToken" class="loading-height">
      <div class="text-center mt-8">
        <h2 class="mt-2">API ключ не добавлен</h2>
        <h3>Но это легко исправить 😉</h3>
        <VBtn
          prepend-icon="tabler-plus"
          class="mt-6"
          variant="tonal"
          @click="isApikeyDialogVisible = true"
        >
          Добавить API ключ
        </VBtn>
      </div>
    </div>
    <div v-else-if="!stats.length && !isPreloader" class="loading-height">
      Нет заказов
    </div>
    <div v-else class="loading-height">
      <VProgressCircular indeterminate color="primary" />
    </div>
    <ApiKeyModal
      v-if="isApikeyDialogVisible"
      :shop-name="selectedShop?.name"
      :shop-id="selectedShop?.id"
      :api-token="selectedShop?.apiToken"
      @close="isApikeyDialogVisible = false"
      @update="getStats"
    />
  </VCard>
</template>

<style scoped>
.loading-height {
  height: 350px;
  display: flex;
  justify-content: center;
  align-items: center;
}

::v-deep(.apexcharts-xaxis text),
::v-deep(.apexcharts-yaxis text) {
  user-select: text !important;
  pointer-events: all !important;
  cursor: text;
}
</style>
