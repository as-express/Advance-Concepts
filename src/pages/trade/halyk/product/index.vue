<script setup lang="ts">
import shopNotFoundImage from '@/assets/images/illustrations/sitting-man-with-laptop.png'

import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import {
  getModuleVisibleElements,
  getPaginationData,
  getTableParams,
  saveModuleVisibleElements,
  saveTableParams,
} from '@/shared/table/service'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import RowsNotFound from '@/views/components/ui/RowsNotFound.vue'
import type { ProductVisibleElements } from '@/views/trade/product/types'
import { initProductVisibleElements } from '@/views/trade/product/types'
import { TABLE_MODULE } from '@/shared/table/consts'
import ProductImportModal from '@/views/trade/product/components/import-export/halyk/ProductImportModal.vue'
import ProducUnloadingtImportModal from '@/views/trade/product/components/import-export/halyk/ProductUnloadingModal.vue'
import ProductExportModal from '@/views/trade/product/components/import-export/halyk/ProductExportModal.vue'
import ProductMarginExportModal from '@/views/trade/product/components/import-export/ProductMarginExportModal.vue'
import ProductDetourModal from '@/views/trade/product/components/modal/halyk/ProductDetourModal.vue'
import MassiveChangeModal from '@/views/trade/product/components/modal/halyk/MassiveChangeModal.vue'
import ProductFilterDrawer from '@/views/trade/product/components/trade/filter/ProductFilterDrawer.vue'
import ProductsSearchBar from '@/views/components/trade/halyk/ProductsSearchBar.vue'
import ProductCard from '@/views/components/trade/halyk/ProductCard.vue'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import PaginationWithInput from '@/@core/components/PaginationWithInput.vue'
import ShopProductPaymentModal from '@/views/trade/shop/halyk/ShopProductPaymentModal.vue'
import { HalykPaymentType } from '@/shared/halyk'

export interface ISelectedShopProduct {
  productId: string | null
  shopId: number | null
  installmentOrLoanPeriod: number | null
  paymentType: HalykPaymentType | null
  productName: string | null
}

const moduleName = TABLE_MODULE.HALYK_SHOP_PRODUCT
const store = useTradeProductStore()

const isPreloader = ref(false)
const totalRows = ref(0)
const totalPages = ref(1)
const filterList = ref([])
const activeFilter = ref(false)

const isFirstLoadCompleted = ref(false)

const isImportDialogOpen = ref(false)
const isExportDialogOpen = ref(false)
const isUnloadingDialogOpen = ref(false)
const isExportMarginDialogOpen = ref(false)
const isMassiveChangeDialogOpen = ref(false)

const isProductFilterDrawerOpen = ref(false)
const isPreloaderSendBatchUnsale = ref(false)
const isPreloaderSendBatchEnableBot = ref(false)
const isShopProductPaymentDialogOpen = ref(false)
const selectedShopProduct = ref<ISelectedShopProduct>({
  productId: null,
  shopId: null,
  installmentOrLoanPeriod: null,
  paymentType: null,
  productName: null,
})
const selectedShop = computed(() => store.selectedShop)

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
  isIncorrectMonitoring: [],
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
  const productIds = store.products.map((product) => product.productId)
  if (productIds.length === 0) return

  const { requestStatus, data } = <RequestResult>(
    await sendGet('halyk/shop/product/get-list-by-product-ids', {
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
    await sendGet('halyk/shop/product/get-list', { ...tableParams })
  )

  if (requestStatus) {
    store.setShops(data.shops)
    store.setSelectedShop(data.selectedShop)
    store.setProducts(data.list)
    totalPages.value = data.pages !== 0 ? data.pages : 1
    totalRows.value = data.total
    filterList.value = data.filters
    activeFilter.value = data.useFilter
    if (data?.selectedShop?.id)
      store.halykFetchShopCities(data?.selectedShop?.id)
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
      store.products.map((product) => product.productId),
    )
  else store.setSelectedProducts([])
}

const batchUnsale = async () => {
  isPreloaderSendBatchUnsale.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/shop/product/batch-unsale', {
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
    await sendPost('halyk/shop/product/batch-enable-bot', {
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
    await sendPost('halyk/shop/product/batch-disable-bot', {
      shopId: store.selectedShop?.id,
      productIds: store.selectedProductIds,
    })
  )

  if (requestStatus) fetchRows()

  isPreloaderSendBatchEnableBot.value = false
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

const selectShopProduct = (payload: ISelectedShopProduct) => {
  selectedShopProduct.value = payload
  isShopProductPaymentDialogOpen.value = true
}

const gridClass = () => {
  if (store.selectedShop?.isUseXml) {
    if (store.selectedShop?.isOrdersFunctionOn) {
      return 'shopProduct__grid__useXml__orders'
    }
    return 'shopProduct__grid__useXml'
  }

  if (store.selectedShop?.isOrdersFunctionOn) return 'shopProduct__grid__orders'
  return 'shopProduct__grid'
}

const updateShopProduct = (
  installmentOrLoadPeriod: number,
  paymentType: HalykPaymentType,
  productId: string,
) => {
  store.updateProductMonitoring(productId, installmentOrLoadPeriod, paymentType)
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
                  v-model="selectedShop.id"
                  mandatory
                  divided
                  class="h-max overflow-x-scroll md:overflow-x-hidden"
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
                  {{ $t('pages.product.massive-changes') }}
                </VBtn>
                <!-- <VBtn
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
                  @click="isExportMarginDialogOpen = true"
                >
                  <VIcon icon="tabler-database-export" class="mr-md-1" />
                  <span>{{ $t('pages.product.export-margin') }} </span>
                </VBtn>
                <VBtn size="small">
                  <RouterLink to="/trade/product/form/kaspi" class="text-white">
                    {{ $t('pages.product.add-product') }}
                  </RouterLink>
                </VBtn> -->

                <!-- <VBtn
                  v-if="store.selectedShop && store.selectedShop.id === 2340"
                  color="secondary"
                  size="small"
                  @click="isPriceListDialogOpen = true"
                >
                  <span>Загрузить прайс лист</span>
                </VBtn> -->

                <!-- <VBtn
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
                  {{ $t('pages.product.unsale') }}
                </VBtn> -->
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
                  {{ $t('pages.product.enable-bot') }}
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
                  {{ $t('pages.product.disable-bot') }}
                </VBtn>
                <VBtn
                  color="secondary"
                  size="small"
                  @click="isExportDialogOpen = true"
                >
                  <VIcon icon="tabler-database-export" class="mr-md-1" />
                  <span>Экспорт</span>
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
                  color="success"
                  size="small"
                  @click="isUnloadingDialogOpen = true"
                >
                  <VIcon icon="tabler-database-import" class="mr-md-1" />
                  <span>Выгрузка</span>
                </VBtn>
              </div>
              <div class="d-flex flex-wrap gap-4 px-4 pb-3 align-center">
                <VCheckboxBtn
                  v-model="showOnlyBuyedCities"
                  :label="$t('pages.product.only-buyed-cities')"
                  @change="handleChangeShowOnlyBuyedCities"
                />
              </div>
              <!-- <VCheckboxBtn
                  v-if="store.shops.length > 1"
                  v-model="showAllShopsProducts"
                  :label="$t('pages.product.show-all-cities')"
                  @change="handleChangeShowAllShopProducts"
                /> -->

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
                  {{ $t('pages.product.active-filter-not-all-cities-showed') }}
                </span>
              </div>
            </VCard>
          </VCol>
          <VCheckboxBtn
            v-model="isSelectedAll"
            class="px-3 shopProduct__select_all"
            label="выделить все"
            @click="selectAll"
          />
          <VCol cols="12" md="12">
            <div v-if="!isPreloader && store.products.length > 0">
              <div class="d-flex align-center justify-space-between pb-5">
                <span class="d-lg-block d-none text-sm text-disabled">
                  {{ paginationData }}
                </span>

                <PaginationWithInput
                  v-model:currentPage="tableParams.pagination.currentPage"
                  :total-pages="totalPages"
                  :total-visible="5"
                />
              </div>
              <div class="shopProduct__header py-2 px-3">
                <div>
                  <VCheckbox v-model="isSelectedAll" @click="selectAll" />
                </div>
                <div class="shopProduct__headerInner" :class="gridClass()">
                  <div>{{ $t('pages.product.city-place') }}</div>
                  <div v-if="store.selectedShop?.isUseXml">
                    {{ $t('pages.product.preorder') }}
                  </div>
                  <div>{{ $t('pages.product.first-place') }}</div>
                  <div>{{ $t('pages.product.purchase-price') }}</div>
                  <div>{{ $t('pages.product.price-margin') }}</div>
                  <div>{{ $t('pages.product.min-price-margin') }}</div>
                  <div>{{ $t('pages.product.max-price') }}</div>
                  <div>{{ $t('pages.product.step') }}</div>
                  <div>{{ $t('pages.product.shop-point') }}</div>
                  <div v-if="store.selectedShop?.isOrdersFunctionOn">
                    {{ $t('pages.product.quantity') }}
                  </div>
                  <div>{{ $t('pages.product.settings') }}</div>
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
                  @selectShopProductEmit="(payload: ISelectedShopProduct) => selectShopProduct(payload)"
                />
              </VLazy>

              <div class="d-flex align-center justify-space-between py-5 px-5">
                <span class="d-lg-block d-none text-sm text-disabled">
                  {{ paginationData }}
                </span>

                <PaginationWithInput
                  v-model:currentPage="tableParams.pagination.currentPage"
                  :total-pages="totalPages"
                  :total-visible="5"
                />
              </div>
            </div>
            <PreloaderCircular v-else-if="isPreloader" class="mt-8" />
            <RowsNotFound v-else :text="$t('pages.product.settings')" />
          </VCol>
        </VRow>
      </VCol>
    </VRow>
    <ProductDetourModal
      v-if="store.isHalykProductDetourDialogOpen"
      :payload="store.halykDetourInfoPayload"
      @close="store.closeHalykDetourInfo"
    />
    <ProductImportModal
      v-if="isImportDialogOpen"
      :shop-id="store.selectedShop?.id"
      @close="isImportDialogOpen = false"
    />
    <ProducUnloadingtImportModal
      v-if="isUnloadingDialogOpen"
      :shop-id="store.selectedShop?.id"
      @close="isUnloadingDialogOpen = false"
    />
    <ProductExportModal
      v-if="isExportDialogOpen && store.selectedShop?.id"
      :shop-id="store.selectedShop?.id"
      @close="isExportDialogOpen = false"
    />
    <ProductMarginExportModal
      v-if="isExportMarginDialogOpen && store.selectedShop?.id"
      :shop-id="store.selectedShop?.id"
      @close="isExportMarginDialogOpen = false"
    />
    <MassiveChangeModal
      v-if="isMassiveChangeDialogOpen && store.selectedShop?.id"
      :shop-id="store.selectedShop?.id"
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
    <ShopProductPaymentModal
      v-if="isShopProductPaymentDialogOpen"
      :shop-id="selectedShopProduct.shopId"
      :product-id="selectedShopProduct.productId"
      :paymentType="selectedShopProduct.paymentType"
      :product-name="selectedShopProduct.productName"
      :installmentOrLoanPeriod="selectedShopProduct.installmentOrLoanPeriod"
      @close="isShopProductPaymentDialogOpen = false"
      @update="(paymentTypeVar: HalykPaymentType,
    installmentOrLoanPeriodVar: number, productId: string) => updateShopProduct(installmentOrLoanPeriodVar, paymentTypeVar,productId)"
    />
  </div>
  <div v-else-if="!isPreloader" class="justify-center h-100 align-center">
    <div class="text-center mt-8 flex flex-col items-center justify-center">
      <img class="w-72" :src="shopNotFoundImage" height="200" />
      <h2 class="mt-2">{{ $t('pages.product.no-shop-kaspi') }}</h2>
      <h3>{{ $t('pages.product.to-see-products-add-shop') }}</h3>
      <VBtn
        prepend-icon="tabler-plus"
        class="mt-6"
        variant="tonal"
        :to="{ name: 'trade-shop-form-halyk-id', params: { id: 'new' } }"
      >
        {{ $t('pages.shop.add-shop') }}
      </VBtn>
    </div>
  </div>
  <PreloaderCircular v-else class="mt-8" />
</template>

<route lang="yaml">
meta:
  action: HalykShopProductForm
  subject: HalykShop
</route>
