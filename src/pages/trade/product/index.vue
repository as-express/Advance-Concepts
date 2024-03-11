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
import { useTradeProductStore } from '@/stores/TradeProduct/TradeProductStore'

const moduleName = TABLE_MODULE.SHOP_PRODUCT
const store = useTradeProductStore()

const isPreloader = ref(false)
const isPreloaderExport = ref(false)
const totalRows = ref(0)
const totalPages = ref(1)
const filterList = ref([])
const activeFilter = ref(false)

const isFirstLoadCompleted = ref(false)

const isImportDialogOpen = ref(false)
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

const showOnlyBuyedCities = ref<boolean>(
  !!localStorage.getItem('ShopProduct-ShowOnlyBuyedCities'),
)

const showAllShopsProducts = ref<boolean>(
  !!localStorage.getItem('ShopProduct-ShowAllShopsProducts'),
)

const isSelectedAll = ref(false)

const moduleVisibleElements = <ProductVisibleElements>(
  reactive(getModuleVisibleElements(moduleName, initProductVisibleElements))
)

watch(moduleVisibleElements, () => {
  saveModuleVisibleElements(moduleName, moduleVisibleElements)
})

const paginationData = computed(() => {
  return getPaginationData(
    store.products.length,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    totalRows.value,
  )
})

const oldCurrentPage = ref()

const fetchAllShopsProducts = async () => {
  const productIds = store.products.map(product => product.productId)
  if (productIds.length === 0) return

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/product/get-list-by-product-ids', {
      productIds: JSON.stringify(productIds),
    })
  )

  if (requestStatus) store.setRestProducts(data)
}

const fetchRows = async () => {
  isPreloader.value = true
  isSelectedAll.value = false
  store.setSelectedProducts([])
  isPreloader.value = true

  oldCurrentPage.value = tableParams.pagination.currentPage
  saveTableParams(moduleName, tableParams)

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/product/get-list', { ...tableParams })
  )

  if (requestStatus) {
    store.setShops(data.shops)
    store.setSelectedShop(data.selectedShop)
    store.setProducts(data.list)
    totalPages.value = data.pages !== 0 ? data.pages : 1
    totalRows.value = data.total
    filterList.value = data.filters
    activeFilter.value = data.useFilter
    if (data?.selectedShop?.id) store.fetchShopCities(data?.selectedShop?.id)
    if (showAllShopsProducts.value) fetchAllShopsProducts()
  }

  isPreloader.value = false
  isFirstLoadCompleted.value = true
}

watchEffect(fetchRows)

const handleSearch = (value: string) => {
  tableParams.pagination.currentPage = 1
  tableParams.search = value
}

const handlePerPageChange = (value: number) =>
  (tableParams.pagination.perPage = value)

watch(
  () => tableParams.pagination.perPage,
  () => (tableParams.pagination.currentPage = 1),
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

const massiveChange = () => {
  fetchRows()
  isMassiveChangeDialogOpen.value = false
}

const selectAll = () => {
  if (!isSelectedAll.value)
    store.setSelectedProducts(
      store.products.map(product => product.productId),
    )
  else store.setSelectedProducts([])
}

const batchUnsale = async () => {
  isPreloaderSendBatchUnsale.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/batch-unsale', {
      shopId: store.selectedShop?.id,
      productIds: store.selectedProductIds,
    })
  )

  if (requestStatus) fetchRows()

  isPreloaderSendBatchUnsale.value = false
}

const batchEnableBot = async () => {
  isPreloaderSendBatchEnableBot.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/batch-enable-bot', {
      shopId: store.selectedShop?.id,
      productIds: store.selectedProductIds,
    })
  )

  if (requestStatus) fetchRows()

  isPreloaderSendBatchEnableBot.value = false
}

const batchDisableBot = async () => {
  isPreloaderSendBatchEnableBot.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/batch-unable-bot', {
      shopId: store.selectedShop?.id,
      productIds: store.selectedProductIds,
    })
  )

  if (requestStatus) fetchRows()

  isPreloaderSendBatchEnableBot.value = false
}

const exportProducts = async () => {
  isPreloaderExport.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/product/export', {
      shopId: store.selectedShop?.id,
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

const handleChangeShowAllShopProducts = (event: any) => {
  const value = event?.target?.checked

  if (value) fetchAllShopsProducts()

  value
    ? localStorage.setItem('ShopProduct-ShowAllShopsProducts', 'true')
    : localStorage.removeItem('ShopProduct-ShowAllShopsProducts')
}
</script>

<template>
  <div v-if="store.shops.length">
    <VRow>
      <VCol cols="12" md="12">
        <VRow>
          <VCol cols="12" lg="12">
            <VCard>
              <div class="pa-4">
                <VBtnToggle
                  mandatory
                  divided
                  style="height: 30px"
                  color="primary"
                  variant="outlined"
                >
                  <VBtn
                    v-for="(shop, key) in store.shops"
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

                <VBtn size="small" :disabled="isPreloaderExport">
                  <RouterLink to="/trade/product/form/kaspi" class="text-white">
                    Добавить товар
                  </RouterLink>
                </VBtn>
              </div>
              <div class="d-flex flex-wrap gap-4 px-4 pb-3 align-center">
                <VBtn
                  size="small"
                  color="error"
                  :disabled="!store.selectedProductIds?.length"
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
                  :disabled="!store.selectedProductIds?.length"
                  @click="batchEnableBot"
                >
                  <VProgressCircular
                    v-if="isPreloaderSendBatchEnableBot"
                    :disabled="isPreloaderSendBatchEnableBot"
                    color="primary"
                  />
                  Включить бота
                </VBtn>
                <VBtn
                  size="small"
                  color="error"
                  :disabled="!store.selectedProductIds?.length"
                  @click="batchDisableBot"
                >
                  <VProgressCircular
                    v-if="isPreloaderSendBatchEnableBot"
                    :disabled="isPreloaderSendBatchEnableBot"
                    color="secondary"
                  />
                  Выключить бота
                </VBtn>
                <VCheckboxBtn
                  v-model="showOnlyBuyedCities"
                  label="Только купленные города"
                  @change="handleChangeShowOnlyBuyedCities"
                />
                <VCheckboxBtn
                  v-if="store.shops.length > 1"
                  v-model="showAllShopsProducts"
                  label="Показывать все магазины"
                  @change="handleChangeShowAllShopProducts"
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
          <VCheckboxBtn v-model="isSelectedAll" class="px-3 shopProduct__select_all" label="выделить все" @click="selectAll" />
          <VCol cols="12" md="12">
            <div v-if="!isPreloader && store.products.length > 0">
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
                    !store.selectedShop?.isUseXml
                      ? 'shopProduct__grid'
                      : 'shopProduct__grid__useXml'
                  "
                >
                  <div>Город / место</div>
                  <div v-if="store.selectedShop?.isUseXml">Предзаказ</div>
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
                v-for="(product, indexProduct) in store.products"
                :key="indexProduct"
                unrender="true"
                :min-height="100"
              >
                <ProductCard
                  :product="product"
                  :index-product="indexProduct"
                  :show-only-buyed-cities="showOnlyBuyedCities"
                  :show-all-shops-products="showAllShopsProducts"
                  @onDeleteShopProduct="fetchRows"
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
      v-if="store.isProductDetourDialogOpen"
      :payload="store.detourInfoPayload"
      @close="store.closeDetourInfo"
    />
    <ProductImportModal
      v-if="isImportDialogOpen"
      @close="isImportDialogOpen = false"
    />
    <MassiveChangeModal
      v-if="isMassiveChangeDialogOpen"
      :shop-id="store.selectedShop.id"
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
