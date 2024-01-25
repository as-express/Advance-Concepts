<script setup lang="ts">
import shopNotFoundImage from '@/assets/images/illustrations/sitting-man-with-laptop.png'

import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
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
import ProductImportModal from '@/views/trade/product/components/import-export/ProductImportModal.vue'
import ProductDetourModal from '@/views/trade/product/components/modal/ProductDetourModal.vue'
import MassiveChangeModal from '@/views/trade/product/components/modal/MassiveChangeModal.vue'
import ProductFilterDrawer from '@/views/trade/product/components/trade/filter/ProductFilterDrawer.vue'

const moduleName = TABLE_MODULE.SHOP_PRODUCT

const shops = ref([])

const isPreloader = ref(false)
const isPreloaderExport = ref(false)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])
const filterList = ref([])
const activeFilter = ref(false)

const isFirstLoadCompleted = ref(false)

const isImportDialogOpen = ref(false)
const isProductDetourDialogOpen = ref(false)
const isMassiveChangeDialogOpen = ref(false)

const isProductFilterDrawerOpen = ref(false)
const isPreloaderSendBatchUnsale = ref(false)
const isPreloaderSendBatchEnableBot = ref(false)

const { sendPost, sendGet } = senderRequest()

const filter = {
  city: [],
  offerStatus: [],
  botStatus: [],
  marginType: [],
  downPrice: [],
  upPrice: [],
  preOrder: [],
  pos: [],
  minPrice: [],
  category: [],
  brand: [],
}

const tableParams = reactive(getTableParams(moduleName, filter))
const selectedShop = ref(tableParams.shopId)
const selectedShopId = ref(selectedShop.value.id)
const shopCities = ref([])

const showOnlyBuyedCities = ref<boolean>(
  !!localStorage.getItem('ShopProduct-ShowOnlyBuyedCities')
)

const isSelectedAll = ref(false)
const selectedProductIds = ref<string[]>([])

const moduleVisibleElements = <ProductVisibleElements>(
  reactive(getModuleVisibleElements(moduleName, initProductVisibleElements))
)

watch(moduleVisibleElements, () => {
  saveModuleVisibleElements(moduleName, moduleVisibleElements)
})

const paginationData = computed(() => {
  return getPaginationData(
    rows.value.length,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    totalRows.value
  )
})

const oldCurrentPage = ref()

const fetchShopCities = async (shopId: string | number) => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/city/get-list', { id: shopId })
  )

  if (requestStatus) shopCities.value = data.list
}

const fetchRows = async () => {
  isPreloader.value = true
  isSelectedAll.value = false
  selectedProductIds.value = []
  isPreloader.value = true

  oldCurrentPage.value = tableParams.pagination.currentPage
  saveTableParams(moduleName, tableParams)

  tableParams.pagination.perPage = 10
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/product/get-list', { ...tableParams })
  )

  if (requestStatus) {
    shops.value = data.shops
    selectedShop.value = data.selectedShop
    selectedShopId.value = data?.selectedShop?.id
    rows.value = data.list
    totalPages.value = data.pages !== 0 ? data.pages : 1
    totalRows.value = data.total
    filterList.value = data.filters
    activeFilter.value = data.useFilter
    if (data?.selectedShop?.id) fetchShopCities(data?.selectedShop?.id)
  }

  isPreloader.value = false
  isFirstLoadCompleted.value = true
}

watchEffect(fetchRows)

const handleSearch = (value: string) => {
  console.log('KAVO')
  console.log(value)
  tableParams.pagination.currentPage = 1
  tableParams.search = value
}

const handlePerPageChange = (value: string) =>
  (tableParams.pagination.perPage = +value)

watch(
  () => tableParams.pagination.perPage,
  () => (tableParams.pagination.currentPage = 1)
)

const handleClearSearch = () => {
  tableParams.search = ''
  fetchRows()
}

const updateFilters = (filters: any) => {
  tableParams.pagination.currentPage = 1
  tableParams.filter = filters
}

const clearFilter = () => {
  tableParams.pagination.currentPage = 1
  tableParams.filter = {
    ...filter,
  }
}

const selectShop = (shopId: number) => {
  tableParams.pagination.currentPage = 1
  tableParams.shopId = shopId
}

const detourInfoPayload = ref({
  shopId: null,
  productId: '',
  cityId: '',
  cityName: '',
})

const getDetourInfo = (productId: string, cityId: string, cityName: string) => {
  detourInfoPayload.value = {
    shopId: selectedShop.value.id,
    productId,
    cityId,
    cityName,
  }
  isProductDetourDialogOpen.value = true
}

const massiveChange = () => {
  fetchRows()
  isMassiveChangeDialogOpen.value = false
}

const selectAll = () => {
  if (!isSelectedAll.value)
    rows.value.forEach((product: { productId: string }) =>
      selectedProductIds.value.push(product.productId)
    )
  else selectedProductIds.value = []
}

const batchUnsale = async () => {
  isPreloaderSendBatchUnsale.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/batch-unsale', {
      shopId: selectedShopId.value,
      productIds: selectedProductIds.value,
    })
  )

  if (requestStatus) fetchRows()

  isPreloaderSendBatchUnsale.value = false
}

const batchEnableBot = async () => {
  isPreloaderSendBatchEnableBot.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/batch-enable-bot', {
      shopId: selectedShopId.value,
      productIds: selectedProductIds.value,
    })
  )

  if (requestStatus) fetchRows()

  isPreloaderSendBatchEnableBot.value = false
}

const exportProducts = async () => {
  isPreloaderExport.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/product/export', {
      shopId: selectedShopId.value,
    })
  )

  if (requestStatus) window.location.href = data.fileUrl

  isPreloaderExport.value = false
}

const handleChangeShowOnlyBuyedCities = (event: any) => {
  const value = event?.target?.checked

  value
    ? localStorage.setItem('ShopProduct-ShowOnlyBuyedCities', 'true')
    : localStorage.removeItem('ShopProduct-ShowOnlyBuyedCities')
}
</script>

<template>
  <div v-if="shops.length">
    <VRow>
      <VCol cols="12" md="12">
        <VRow>
          <VCol cols="12" lg="12">
            <VCard>
              <div class="pa-4">
                <VBtnToggle
                  v-model="selectedShopId"
                  mandatory
                  divided
                  style="height: 30px"
                  color="primary"
                  variant="outlined"
                >
                  <VBtn
                    v-for="(shop, key) in shops"
                    :key="key"
                    size="small"
                    :value="shop.id"
                    style="height: 30px"
                    @click="selectShop(shop.id)"
                  >
                    {{ shop.name }}
                  </VBtn>
                </VBtnToggle>
              </div>
              <VDivider />
              <ProductsSearchBar
                :table-params="tableParams"
                active-filter="activeFilter"
                @on-input-search="handleSearch"
                @on-per-page-change="handlePerPageChange"
                @on-clear-search="handleClearSearch"
                @on-open-product-filter="isProductFilterDrawerOpen = true"
              />
              <VDivider />
              <div class="d-flex flex-wrap gap-4 pa-4 align-center">
                <VBtn
                  size="small"
                  color="error"
                  :disabled="!selectedProductIds?.length"
                  @click="batchUnsale"
                >
                  <VProgressCircular
                    v-if="isPreloaderSendBatchUnsale"
                    :disabled="isPreloaderSendBatchUnsale"
                    class="mr-2"
                    rounded
                    indeterminate
                    color="secondary"
                    :width="2"
                    size="x-small"
                  />
                  Снять с продажи
                </VBtn>
                <VBtn
                  size="small"
                  :disabled="!selectedProductIds?.length"
                  @click="batchEnableBot"
                >
                  <VProgressCircular
                    v-if="isPreloaderSendBatchEnableBot"
                    :disabled="isPreloaderSendBatchEnableBot"
                    color="primary"
                    @click="batchEnableBot"
                  />
                  Включить бота
                </VBtn>
                <VBtn size="small" @click="isMassiveChangeDialogOpen = true">
                  Массовые изменения
                </VBtn>
                <VBtn
                  color="secondary"
                  size="small"
                  @click="isImportDialogOpen = true"
                >
                  <VIcon icon="tabler-database-import" class="mr-md-1" />
                  <span>Импорт</span>
                </VBtn>
                <VBtn
                  color="secondary"
                  size="small"
                  :disabled="isPreloaderExport"
                  @click="exportProducts"
                >
                  <VProgressCircular
                    v-if="isPreloaderExport"
                    class="mr-2"
                    rounded
                    indeterminate
                    color="secondary"
                    :width="2"
                    size="x-small"
                  />
                  <VIcon v-else icon="tabler-database-export" class="mr-md-1" />
                  <span>Экспорт</span>
                </VBtn>
                <VCheckbox
                  v-model="showOnlyBuyedCities"
                  label="Только купленные города"
                  @change="handleChangeShowOnlyBuyedCities"
                />
              </div>
              <div
                v-if="activeFilter"
                class="d-flex px-4 pb-4 align-center text-sm"
              >
                <VIcon
                  icon="tabler-x"
                  class="mr-1 cursor-pointer text-link"
                  @click="clearFilter"
                />
                <span class="text-warning">
                  Активен фильтр, часть товаров не отображается.
                </span>
              </div>
            </VCard>
          </VCol>
          <VCol cols="12" md="12">
            <div v-if="!isPreloader && rows.length > 0">
              <div class="d-flex align-center justify-space-between pb-5">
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

              <div class="shopProduct__header py-2 px-3">
                <div>
                  <VCheckbox v-model="isSelectedAll" @click="selectAll" />
                </div>
                <div
                  class="shopProduct__headerInner"
                  :class="
                    !selectedShop.isUseXml
                      ? 'shopProduct__grid'
                      : 'shopProduct__grid__useXml'
                  "
                >
                  <div>Город / место</div>
                  <div v-if="selectedShop.isUseXml">Предзаказ</div>
                  <div>1 место</div>
                  <div>Закуп.цена</div>
                  <div>Цена / маржа</div>
                  <div>Мин.цена / маржа</div>
                  <div>Макс.цена</div>
                  <div>Шаг</div>
                  <div>Точки продаж</div>
                  <div>Настройки</div>
                </div>
              </div>
              <VLazy
                v-for="(product, indexProduct) in rows"
                :key="indexProduct"
                unrender="true"
                :min-height="100"
              >
                <ProductTable
                  :product="product"
                  :selected-product-ids="selectedProductIds"
                  :index-product="indexProduct"
                  :selected-shop="selectShop"
                  :shop-cities="shopCities"
                  :show-only-buyed-cities="showOnlyBuyedCities"
                />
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
            <PreloaderCircular v-else-if="isPreloader" class="mt-8" />
            <RowsNotFound v-else text="Товары не найдены" />
          </VCol>
        </VRow>
      </VCol>
    </VRow>
    <ProductDetourModal
      v-if="isProductDetourDialogOpen"
      :payload="detourInfoPayload"
      @close="isProductDetourDialogOpen = false"
    />
    <ProductImportModal
      v-if="isImportDialogOpen"
      @close="isImportDialogOpen = false"
    />
    <MassiveChangeModal
      v-if="isMassiveChangeDialogOpen"
      :shop-id="selectedShopId"
      @close="isMassiveChangeDialogOpen = false"
      @update="massiveChange"
    />
    <ProductFilterDrawer
      v-model:isDrawerOpen="isProductFilterDrawerOpen"
      :selected-filters="tableParams.filter"
      :filters="filterList"
      :is-preloader="isPreloader"
      :active-filter="activeFilter"
      @update-filters="updateFilters"
      @clear-filter="clearFilter"
    />
  </div>
  <div v-else-if="!isPreloader" class="justify-center h-100 align-center">
    <div class="text-center mt-8">
      <img :src="shopNotFoundImage" height="200" />
      <h2 class="mt-2">Магазины KASPI отсутствуют</h2>
      <h3>Чтобы видить товары добавьте магазин</h3>
      <VBtn
        prepend-icon="tabler-plus"
        class="mt-6"
        variant="tonal"
        :to="{ name: 'trade-shop-form-kaspi-id', params: { id: 'new' } }"
      >
        Добавить магазин
      </VBtn>
    </div>
  </div>
  <PreloaderCircular v-else class="mt-8" />
</template>

<route lang="yaml">
meta:
  action: KaspiShopProductForm
  subject: KaspiShop
</route>
