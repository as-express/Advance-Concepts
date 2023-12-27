<script setup lang="ts">
import debounce from 'lodash.debounce'

import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import ProductFilterDrawer from '@/views/trade/product/components/trade/filter/ProductFilterDrawer-111.vue'
import {
  getModuleVisibleElements,
  getPaginationData,
  getTableParams,
  saveModuleVisibleElements,
  saveTableParams,
} from '@/plugins/table/service'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import RowsNotFound from '@/views/components/ui/RowsNotFound.vue'
import type { ProductVisibleElements } from '@/views/trade/product/types'
import { initProductVisibleElements } from '@/views/trade/product/types'
import { TABLE_MODULE } from '@/plugins/table/consts'

import formatUtils from '@/plugins/format.utils'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import OmarketThead from '@/pages/omarket/product/components/OmarketThead.vue'
import PosCitiesModal from '@/pages/omarket/product/components/PosCitiesModal.vue'

const { formatNumber } = formatUtils()

const isFormDrawerVisible = ref(false)
const isPosCitiesModal = ref(false)

const moduleName = TABLE_MODULE.OMARKET_PRODUCT

const selectedId = ref()
const isPreloader = ref(false)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])
const filterList = ref([])

const isFirstLoadCompleted = ref(false)
const activeFilter = ref(false)

const {
  sendGet,
  sendPost,
} = senderRequest()

const filter = {
  status: [],
  pos: [],
  posRegion: [],
  range: [],
  categoryName: [],
  brandName: [],
}

const defaultRange: any = [1, 35]
const tableParams = reactive(getTableParams(moduleName, filter, defaultRange))

const moduleVisibleElements = <ProductVisibleElements>reactive(getModuleVisibleElements(moduleName, initProductVisibleElements))

watch(moduleVisibleElements, () => {
  saveModuleVisibleElements(moduleName, moduleVisibleElements)
})

const paginationData = computed(() => {
  return getPaginationData(rows.value.length, tableParams.pagination.currentPage, tableParams.pagination.perPage, totalRows.value)
})

const oldCurrentPage = ref()

const fetchRows = async () => {
  isPreloader.value = true

  oldCurrentPage.value = tableParams.pagination.currentPage
  saveTableParams(moduleName, tableParams)

  const { requestStatus, data } = <RequestResult> await sendGet('product/get-list', { ...tableParams }, 'omarket')
  if (requestStatus)
    rows.value = data.list

  totalPages.value = data.pages !== 0 ? data.pages : 1
  totalRows.value = data.total

  // activeFilter.value = data.useFilter
  filterList.value = data.filters

  // activeShops.value = data.activeShops
  // shopInactiveAuthList.value = data.shopInactiveAuthList
  // shopInactiveLimitList.value = data.shopInactiveLimitList

  isPreloader.value = false
  isFirstLoadCompleted.value = true
}

watchEffect(fetchRows)

const searchQuery = ref(tableParams.search)

const onSearch = debounce(e => {
  tableParams.pagination.currentPage = 1
  tableParams.search = e.target.value
}, 500)

const updateFilters = (filters: any) => {
  tableParams.pagination.currentPage = 1
  tableParams.filter = filters
}

const deleteConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  const res = <RequestResult> await sendPost('product-partner/delete', {
    productId: selectedId.value,
  })

  if (res.requestStatus)
    fetchRows()
}

const clearFilter = () => {
  tableParams.pagination.currentPage = 1
  searchQuery.value = ''
  tableParams.search = ''
  tableParams.filter = {
    ...filter,
  }
}

const clearSearch = () => {
  tableParams.search = ''
  fetchRows()
}

const resolveSellStatus = (cityCount: number) => {
  if (cityCount > 0)
    return { text: 'На продаже', color: 'success' }

  return { text: 'Снят с продажи', color: 'error' }
}

const resolveIcon = (count: number) => {
  if (count > 0)
    return 'tabler-check'

  return 'tabler-x'
}

const updateRange = (data: any) => {
  console.log(data)
  tableParams.range = data
  fetchRows()
}

const posCities = [
  {
    key: 'firstCount',
    fieldCities: 'firstCities',
    activeColor: 'success',
  },
  {
    key: 'twoCount',
    fieldCities: 'twoCities',
    activeColor: 'info',
  },
  {
    key: 'otherCount',
    fieldCities: 'otherCities',
    activeColor: 'warning',
  },
  {
    key: 'noneCount',
    fieldCities: 'noneCities',
    activeColor: 'error',
  },
]

const posCitiesPayload = ref({
  productId: 0,
  cityId: 0,
  key: 'firstCount',
})

const openPosCitiesModal = (payload: { productId: number; cityId: number; key: string }) => {
  isPosCitiesModal.value = true
  posCitiesPayload.value = payload
}
</script>

<template>
  <div v-if="isFirstLoadCompleted">
    <div>
      <VRow>
        <VCol cols="12">
          <VCard>
            <VRow class="pa-4">
              <VCol
                cols="12"
                md="6"
                class="d-flex"
              >
                <VTextField
                  v-model="searchQuery"
                  prepend-inner-icon="tabler-search"
                  placeholder="Поиск"
                  clearable
                  @input="onSearch"
                  @click:clear="clearSearch"
                />
                <div
                  class="ml-2 d-none d-lg-block"
                  style="width: 80px;"
                >
                  <VSelect
                    v-model="tableParams.pagination.perPage"
                    density="compact"
                    variant="outlined"
                    :items="[10, 20, 30, 50]"
                  />
                </div>
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <div class="d-flex align-center h-100 gap-3 justify-end">
                  <VBtn
                    v-if="1 === 2"
                    variant="outlined"
                    color="success"
                    size="small"
                    :to="{ name: 'trade-product-form-kaspi' }"
                  >
                    <VIcon
                      icon="tabler-plus"
                      class="mr-md-1"
                    />
                    <span class="d-none d-md-block">Добавить</span>
                  </VBtn>
                  <VBtn
                    :variant="activeFilter ? 'elevated' : 'outlined'"
                    :color="activeFilter ? 'warning' : 'secondary'"
                    size="small"
                    @click="isFormDrawerVisible = true"
                  >
                    <VIcon
                      icon="tabler-filter"
                      class="mr-md-1"
                    />
                    <span class="d-none d-md-block">Фильтр</span>
                  </VBtn>
                </div>
              </VCol>
            </VRow>
          </VCard>
        </VCol>
      </VRow>
      <div v-if="!isPreloader && rows.length > 0">
        <div
          class="d-flex align-center justify-space-between py-5 px-5"
        >
          <span class="d-lg-block d-none text-sm text-disabled">
            {{ paginationData }}
          </span>

          <VPagination
            v-model="tableParams.pagination.currentPage"
            size="small"
            :total-visible="5"
            :length="totalPages"
          />
        </div>
        <VLazy
          v-for="(row, indexProduct) in rows"
          :key="indexProduct"
          unrender="true"
          :min-height="100"
        >
          <VCard class="mb-8">
            <div class="d-flex justify-space-between pa-3 flex-wrap">
              <div class="d-flex">
                <div class="mr-3 position-relative">
                  <VAvatar
                    variant="tonal"
                    rounded="0"
                    size="54"
                  >
                    <VImg
                      width="54"
                      height="54"
                      style="z-index:0;"
                      :src="`https://omarket.kz${row.thumbnailUrl}`"
                    />
                  </VAvatar>
                </div>
                <div>
                  <a
                    :href="`https://omarket.kz${row.url}`"
                    class="text-subtitle-2 text-primary"
                    target="_blank"
                  >
                    {{ row.name }}
                  </a>
                  <div class="text-caption">
                    <div class="d-flex gap-1">
                      <div class="text-secondary">
                        {{ row.id }}
                      </div>
                      <span>/</span>
                      <span>{{ row.categoryName }}</span>
                      <span>/</span>
                      <span>{{ row.brandName }}</span>
                    </div>
                    <div class="d-flex gap-1">
                      <span class="text-secondary">Мониторинг:</span>
                      <DateFormat
                        v-if="row.monitoringDate"
                        :date="row.monitoringDate"
                      />
                      <div
                        v-else
                        class="text-error"
                      >
                        Еще не мониторился
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <VDivider class="d-md-none mt-2 mb-2 border-0" />
              <div
                class="d-flex text-sm"
              >
                <VChip
                  v-if="row.monitoringDate"
                  class="font-weight-semibold"
                  :color="resolveSellStatus(row.cities.length).color"
                  variant="outlined"
                  label
                >
                  {{ resolveSellStatus(row.cities.length).text }}
                </VChip>
                <div
                  v-else
                  class="text-secondary"
                >
                  Статус неизвестен
                </div>
              </div>
            </div>

            <div>
              <VDivider />
              <VTable class="table-compact text-no-wrap">
                <OmarketThead />
                <tbody v-if="row.cities.length">
                  <tr
                    v-for="(city, cityIndex) in row.cities"
                    :key="cityIndex"
                  >
                    <td>
                      <div
                        class="d-flex"
                        :class="city.cityId === 1 ? 'font-weight-semibold' : ''"
                      >
                        <span>{{ city.cityName }}</span>
                        <span
                          v-if="city.cityId === 1"
                          class="ml-1"
                        >({{ row.mainCityCount }} шт)</span>
                      </div>
                    </td>
                    <td
                      v-for="(pos, posIndex) in posCities"
                      :key="posIndex"
                      :class="`text-${city[pos.key] > 0 ? pos.activeColor : 'secondary'}`"
                    >
                      <div
                        v-if="city.cityId === 1"
                        class="el-clickable d-inline-block"
                        @click="openPosCitiesModal({ productId: row.id, cityId: city.cityId, key: pos.fieldCities })"
                      >
                        {{ city[pos.key] }} шт
                      </div>
                      <VIcon
                        v-else
                        :icon="resolveIcon(city[pos.key])"
                        size="16"
                      />
                    </td>
                  </tr>
                </tbody>
                <tbody v-else>
                  <tr>
                    <td
                      colspan="5"
                      class="text-center text-secondary"
                    >
                      <div
                        v-if="row.monitoringDate"
                        class="text-error"
                      >
                        Не найден ни в одном городе
                      </div>
                      <div
                        v-else
                        class="text-secondary"
                      >
                        Неизвестно, ожидает мониторинга...
                      </div>
                    </td>
                  </tr>
                </tbody>
              </VTable>
            </div>
          </VCard>
        </VLazy>

        <div class="d-flex align-center justify-space-between py-5 px-5">
          <span class="d-lg-block d-none text-sm text-disabled">
            {{ paginationData }}
          </span>

          <VPagination
            v-model="tableParams.pagination.currentPage"
            size="small"
            :total-visible="5"
            :length="totalPages"
          />
        </div>
      </div>
      <PreloaderCircular
        v-else-if="isPreloader"
        class="mt-8"
      />
      <RowsNotFound
        v-else
        text="Товары не найдены"
      />
      <ProductFilterDrawer
        v-model:isDrawerOpen="isFormDrawerVisible"
        :selected-filters="tableParams.filter"
        :filters="filterList"
        :is-preloader="isPreloader"
        :active-filter="activeFilter"
        :current-range="tableParams.range"
        omarket
        @update-filters="updateFilters"
        @clear-filter="clearFilter"
        @update-range="updateRange"
      />
      <PosCitiesModal
        v-if="isPosCitiesModal"
        :payload="posCitiesPayload"
        @close="isPosCitiesModal = false"
      />
    </div>
  </div>
  <div v-else>
    <PreloaderCircular
      class="mt-8"
    />
  </div>
</template>

<route lang="yaml">
meta:
  action: OmarketShopProductForm
  subject: OmarketShop
</route>
