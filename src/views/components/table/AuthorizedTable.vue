<script setup lang="ts">
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import formatUtils from '@/shared/format.utils'
import SortField from '@/views/components/table/SortField.vue'
import senderRequest, { RequestResult } from '@/shared/request'
import { getUserData } from '@/app/router/utils'
import AddProduct from '@/views/components/trade/product/form/AddProduct.vue'
const { formatNumber } = formatUtils()
const { sendPost, sendDelete } = senderRequest()
import { themeConfig } from '@themeConfig';
import ApexCharts from 'vue3-apexcharts';

interface Props {
  rows: any[]
  tableParams: object,
  favoriteProductsList: any[]
}
const props = defineProps<Props>()
const emit = defineEmits(['sorted', 'fetch-favorites'])
const userData = reactive(getUserData())
const selectedProduct = ref({})
const isAddProductOpenDialog = ref(false)
const isPriceHistoryOpen = ref(false)
const stats = ref([])
const series = ref<{ name: string; data: { x: number; y: number; }[] }[]>([]);
const chartOptions = ref();
const chartRef = ref()
const dialogProductData = ref()

const theme = computed({
  get() {
    return themeConfig.app.theme.value
  },
  set(value: typeof themeConfig.app.theme.value) {
    themeConfig.app.theme.value = value
    localStorage.setItem(`${themeConfig.app.title}-theme`, value.toString())
  },
})

const sorted = (field: string, desc: boolean) => {
  props.tableParams.sort.sortBy = field
  props.tableParams.sort.isSortDesc = desc
  emit('sorted', { sortBy: field, isSortDesc: desc })
}

watch(() => stats.value, () => {
  if (!stats.value.length) return;
  series.value = [
    { name: 'Цена', data: stats.value.map((item: any) => ({ x: item.changedAt, y: item.price })) },
  ];
  chartOptions.value = {
    chart: {
      type: 'area',
      stacked: false,
      height: 350,
      zoom: {
        enabled: false,
      },
    },
    dataLabels: {
      enabled: true,
    },
    markers: {
      size: 0,
      style: {
        colors: theme.value === 'dark' ? '#FFF' : '#000',
      },
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        inverseColors: false,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [20, 100, 100, 100],
      },
    },
    yaxis: {
      labels: {
        style: {
          colors: theme.value === 'dark' ? '#FFF' : '#000',
        },
        offsetX: 0,
        formatter: (val: number) => {
          return new Intl.NumberFormat().format(val);
        },
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    xaxis: {
      type: 'datetime',
      tickAmount: 4,
      min: new Date(stats.value[0].changedAt).getTime(),
      max: new Date(stats.value[stats.value.length - 1].changedAt).getTime(),
      labels: {
        style: {
          colors: theme.value === 'dark' ? '#FFF' : '#000',
        },
        rotate: -15,
        rotateAlways: true,
        formatter: (val: string, timestamp: number) => {
          return new Intl.DateTimeFormat('ru-RU', {
            day: '2-digit',
            month: 'short',
          }).format(new Date(timestamp));
        },
      },
    },
    title: {
      text: `История цен`,
      align: 'left',
      offsetX: 14,
      style: {
        color: theme.value === 'dark' ? '#FFF' : '#000',  // Dynamic title color
      },
    },
    tooltip: {
      theme: theme.value,
    },
    legend: {
      position: 'top',
      horizontalAlign: 'right',
      offsetX: -10,
      labels: {
        colors: theme.value === 'dark' ? '#FFF' : '#000',
      },
    },
  }
}, { immediate: true })


const addFavorite = async (productId: string) => {
  const payload = { partnerId: userData.partnerId, productId: productId }
  props.favoriteProductsList.push({ id: productId })

  const { requestStatus } = <RequestResult>(
    await sendPost('/product-analytics/favorite-product/add', payload)
  )

  if (requestStatus) {
    emit('fetch-favorites')
  } else {
    props.favoriteProductsList = props.favoriteProductsList.filter(
      (favorite) => favorite.id !== productId,
    )
  }
}

const deleteFavorite = async (productId: string) => {
  const payload = { partnerId: userData.partnerId, productId: productId }

  const originalFavorites = [...props.favoriteProductsList]
  const index = props.favoriteProductsList.findIndex(
    (favorite) => favorite.id === productId,
  )

  if (index !== -1) {
    props.favoriteProductsList.splice(index, 1)
  }

  const { requestStatus } = <RequestResult>(
    await sendDelete('/product-analytics/favorite-product/delete', payload)
  )

  if (requestStatus) {
    emit('fetch-favorites')
  } else {
    props.favoriteProductsList = originalFavorites
  }
}

const isFavorite = (productId: string): boolean => {
  return props.favoriteProductsList.some(
    (favorite) => favorite.id === productId,
  )
}

const chooseProduct = (product) => {
  selectedProduct.value = product
  isAddProductOpenDialog.value = true
  console.log(product)
  console.log('selectedProduct', selectedProduct)
}

const getProductPriceHistory = async (productId: string) => {
  isPriceHistoryOpen.value = true
  dialogProductData.value = props.rows.find(item => item.id === productId)
  const { priceHistory } = props.rows.find(item => item.id === productId)
  stats.value = priceHistory
}

const closeDialog = () => {
  isPriceHistoryOpen.value = false;
  chartRef.value.destroy();
  dialogProductData.value = null
  stats.value = []
}
</script>

<template>
  <VTable>
    <thead class="text-no-wrap">
      <tr>
        <th scope="col">Товар</th>
        <th scope="col">Категория</th>
        <th scope="col">Бренд</th>
        <th scope="col">
          <SortField
            label="Цена"
            field="price"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Продавцы"
            field="sellerCount"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Продажи за 14 д."
            field="orderCount"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Оборот за 14 д."
            field="turnover"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Отзывы"
            field="reviewCount"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Рейтинг"
            field="rating"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">Подвязать карточку</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.id">
        <td style="max-width: 280px">
          <div class="d-flex align-center">
            <div class="mr-3">
              <VIcon
                :color="isFavorite(row.id) ? '#FDD835' : 'primary'"
                @click="
                  isFavorite(row.id)
                    ? deleteFavorite(row.id)
                    : addFavorite(row.id)
                "
                class="clickable"
                size="x-large"
              >
                {{ isFavorite(row.id) ? 'mdi-star' : 'mdi-star-outline' }}
              </VIcon>
            </div>
            <div class="mr-3">
              <VAvatar rounded="sm" size="54">
                <VImg :src="row.thumbnailUrl" />
              </VAvatar>
            </div>
            <div>
              <div>
                <a
                  :href="`https://kaspi.kz/shop/p/p-${row.id}`"
                  target="_blank"
                  class="text-link font-weight-semibold"
                >
                  {{ row.name }}
                </a>
                <div class="text-caption mt-1 text-secondary">
                  <div>
                    {{ row.id }}
                  </div>
                  <DateFormat :date="row.updated" />
                </div>
              </div>
            </div>
          </div>
        </td>
        <td>
          <div class="text-standart-theme">
            {{ row.categoryName }}
          </div>
          <div class="mt-1 text-caption">
            {{ row.categoryRootName }}
          </div>
          <div class="text-caption">
            Комиссия: {{ row.commission }}% / {{ row.commissionPromo }}%
          </div>
        </td>
        <td>
          <div v-if="row.brandName" class="text-no-wrap">
            {{ row.brandName }}
          </div>
          <div v-else class="text-secondary">Неизвестен</div>
        </td>
        <td class="text-no-wrap">
          <span v-if="row.sellerCount > 0"
            >{{ formatNumber(row.price) }} ₸</span
          >
          <span v-else class="text-error">Нет продавцов</span>
          <VBtn v-if="row.priceHistory" variant="text" color="primary" @click="getProductPriceHistory(row.id)"
            class="block pa-0 no-uppercase">
            История цен
          </VBtn>
        </td>
        <td class="text-sm">
          {{ row.sellerCount }}
        </td>
        <td>
          {{ row.orderCount }}
        </td>
        <td>{{ formatNumber(row.price * row.orderCount) }} ₸</td>
        <td>
          {{ row.reviewCount }}
        </td>
        <td>
          <div class="d-flex align-center flex-column">
            <span>{{ row.rating }}</span>
          </div>
        </td>
        <td>
          <div class="d-flex justify-center aligh-center">
            <VBtn
              variant="tonal"
              color="default"
              icon="tabler-plus"
              size="32"
              class="rounded"
              @click="chooseProduct(row)"
            />
          </div>
        </td>
      </tr>
      <AddProduct
        :id="selectedProduct.id"
        :name="selectedProduct.name"
        :productId="selectedProduct.id"
        :thumbnai-url="selectedProduct.thumbnailUrl"
        :isOpenDialog="isAddProductOpenDialog"
      />
    </tbody>
      <VDialog v-model="isPriceHistoryOpen" max-width="640">
        <VCard class='pa-3'>
          <VCardActions class="sticky top-0 z-10">
            <VBtn variant="elevated" color="primary" @click="closeDialog" class="ml-auto">
              <VIcon>mdi-close</VIcon>
            </VBtn>
          </VCardActions>
          <div v-if="!stats.length" class="text-center px-10 py-6">
            Нет данных
          </div>
          <div v-else class="d-flex flex-column">
            <div>
              <ApexCharts ref="chartRef" type="area" height="350" :options="chartOptions" :series="series" />
            </div>
            <div class="d-flex flex-no-wrap">
              <VAvatar class="ma-3" rounded="0" size="75">
                <VImg :src="dialogProductData.thumbnailUrl"></VImg>
              </VAvatar>
              <div>
                <a :href="`https://kaspi.kz/shop/p/p-${dialogProductData.id}`" target="_blank"
                  class="text-link font-weight-semibold">
                  {{ dialogProductData.name }}
                </a>
                <div class="text-caption mt-1 text-secondary">
                  <div>
                    {{ dialogProductData.id }}
                  </div>
                  <DateFormat :date="dialogProductData.updated" />
                </div>
              </div>
            </div>

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Категория
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  <div class="text-standart-theme">
                    {{ dialogProductData.categoryName }}
                  </div>
                  <div class="mt-1 text-caption">
                    {{ dialogProductData.categoryRootName }}
                  </div>
                  <div class="text-caption">
                    Комиссия: {{ dialogProductData.commission }}% / {{ dialogProductData.commissionPromo }}%
                  </div>
                </div>
              </VCol>
            </VRow>

            <VDivider />

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Бренд
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  <div v-if="dialogProductData.brandName" class="text-no-wrap">
                    {{ dialogProductData.brandName }}
                  </div>
                  <div v-else class="text-secondary">
                    Неизвестен
                  </div>
                </div>
              </VCol>
            </VRow>

            <VDivider />

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Цена
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  <span v-if="dialogProductData.sellerCount > 0">{{ formatNumber(dialogProductData.price) }} ₸</span>
                  <span v-else class="text-error">Нет продавцов</span>
                </div>
              </VCol>
            </VRow>

            <VDivider />

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Продавцы
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  {{ dialogProductData.sellerCount }}
                </div>
              </VCol>
            </VRow>

            <VDivider />

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Продажи за 14 д.
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  {{ dialogProductData.orderCount }}
                </div>
              </VCol>
            </VRow>

            <VDivider />

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Оборот за 14 д.
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  {{ formatNumber(dialogProductData.price * dialogProductData.orderCount) }} ₸
                </div>
              </VCol>
            </VRow>

            <VDivider />

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Отзывы
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  {{ dialogProductData.reviewCount }}
                </div>
              </VCol>
            </VRow>

            <VDivider />

            <VRow no-gutters>
              <VCol>
                <div class="pa-2 ma-2">
                  Рейтинг
                </div>
              </VCol>
              <VCol :cols="6" :md="4">
                <div class="pa-2 ma-2">
                  <span>{{ dialogProductData.rating }}</span>
                </div>
              </VCol>
            </VRow>
          </div>
        </VCard>
      </VDialog>
  </VTable>
</template>

<style scoped>
.no-uppercase {
  text-transform: none !important;
}
</style>