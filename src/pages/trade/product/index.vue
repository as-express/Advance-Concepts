<script setup lang="ts">
import debounce from 'lodash.debounce'
import shopNotFoundImage from '@/assets/images/illustrations/sitting-man-with-laptop.png'
import { modifyCommission, resolvePosition } from '@/views/trade/product/consts'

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
import DetourBotFormat from '@/views/components/resolvers/DetourBotFormat.vue'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import formatUtils from '@/plugins/format.utils'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import MarginSpan from '@/views/components/editable/MarginSpan.vue'
import ProductComment from '@/views/trade/product/components/ProductComment.vue'
import ProductDetourModal from '@/views/trade/product/components/modal/ProductDetourModal.vue'
import ProductCategoryInfo from '@/views/trade/product/components/ProductCategoryInfo.vue'
import MassiveChangeModal from '@/views/trade/product/components/modal/MassiveChangeModal.vue'
import ProductDampingLevel from '@/views/trade/product/components/ProductDampingLevel.vue'
import ProductFilterDrawer from '@/views/trade/product/components/trade/filter/ProductFilterDrawer.vue'

const { formatNumber } = formatUtils()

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

const searchQuery = ref(tableParams.search)

const onSearch = debounce((e) => {
  tableParams.pagination.currentPage = 1
  tableParams.search = e.target.value
}, 500)

watch(
  () => tableParams.pagination.perPage,
  () => (tableParams.pagination.currentPage = 1)
)

const clearSearch = () => {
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

const resolveOfferStatus = (status: boolean) => {
  if (status) return { text: 'На продаже', color: 'success' }

  return { text: 'Архив', color: 'secondary' }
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

const getDetourInfo = (productId: string, cityId: string, cityName: string) => {
  detourInfoPayload.value = {
    shopId: selectedShop.value.id,
    productId,
    cityId,
    cityName,
  }
  isProductDetourDialogOpen.value = true
}

const filterBuyed = (cities) => {
  if (!cities) return []

  const activeCities = shopCities.value
    .filter((city: { status: string }) => city && city.status === 'ACTIVE')
    .map((city: { cityId: string }) => city.cityId)

  if (showOnlyBuyedCities.value)
    return cities.filter((city: { cityId: string }) =>
      activeCities.includes(city.cityId),
    )
  return cities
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
              <VRow class="pa-4">
                <VCol cols="12" md="12">
                  <div class="d-flex">
                    <VTextField
                      v-model="searchQuery"
                      prepend-inner-icon="tabler-search"
                      placeholder="Поиск по названию, артикулу, категории, бренду"
                      clearable
                      @input="onSearch"
                      @click:clear="clearSearch"
                    />
                    <div class="ml-2 d-none d-lg-block" style="width: 80px">
                      <VSelect
                        v-model="tableParams.pagination.perPage"
                        density="compact"
                        variant="outlined"
                        :items="[10, 20, 30, 50, 100]"
                      />
                    </div>
                    <VSpacer />
                    <VBtn
                      :color="!activeFilter ? 'secondary' : 'warning'"
                      @click="isProductFilterDrawerOpen = true"
                    >
                      Фильтр
                    </VBtn>
                  </div>
                </VCol>
              </VRow>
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
                  :disabled="!selectedProductIds?.length"
                  @click="batch"
                >
                  <VProgressCircular
                    v-if="isPreloaderSendBatch"
                    :disabled="isPreloaderSendBatch"
                    class="mr-2"
                    rounded
                    indeterminate
                    color="secondary"
                    :width="2"
                    size="x-small"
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
                <VCard
                  :class="indexProduct !== 0 ? 'mt-5' : ''"
                  class="shopProduct"
                >
                  <div class="pl-3 pr-4 pb-4 pt-2">
                    <div class="shopProduct__info" style="font-size: 13px">
                      <div class="d-flex align-start">
                        <VCheckbox
                          v-model="selectedProductIds"
                          :value="product.productId"
                        />
                        <ProductImage :img="product.thumbnailUrl" />
                        <div class="ml-1">
                          <ProductTitle
                            :id="product.productId"
                            :name="product.productName"
                          />
                          <div
                            class="text-secondary d-flex gap-1 flex-wrap"
                            style="font-size: 12px"
                          >
                            <span>{{
                              product.categoryName
                                ? product.categoryName
                                : 'Неизвестна'
                            }}</span>
                            /
                            <span>{{
                              product.brandName
                                ? product.brandName
                                : 'Неизвестен'
                            }}</span>
                            /
                            <span>{{ product.productId }}</span>
                          </div>
                          <div class="text-disabled" style="font-size: 12px">
                            Артикул: {{ product.sku }}
                          </div>
                          <SwitchEditable
                            v-model:value="product.isBotEnabled"
                            class="text-sm mt-1"
                            field="isBotEnabled"
                            enabled-text="Бот активирован"
                            disabled-text="Бот отключен"
                            disabled-color="error"
                            api="shop/product/change-bot-enabled"
                            :payload="{
                              shopId: product.shopId,
                              productId: product.productId,
                            }"
                          />
                          <div
                            v-if="product.isSendQueue"
                            class="text-warning text-sm mt-1"
                          >
                            Применение цены...
                          </div>
                        </div>
                      </div>
                      <div>
                        <ProductCategoryInfo
                          :commission="product.commission"
                          :commission-promo="product.commissionPromo"
                          :product-weight="product.weight"
                          :delivery-price="product.deliveryPrice"
                          :promo="product?.isPromo"
                        />
                        <div class="d-flex justify-end align-center gap-3 mt-2">
                          <DetourBotFormat
                            v-if="product.isOnSale && product.isBotEnabled"
                            style="font-size: 12px"
                            :detour="product.detourTime"
                          />
                          <VChip
                            v-if="!selectedShop.isUseXml"
                            :color="resolveOfferStatus(product.isOnSale).color"
                          >
                            {{ resolveOfferStatus(product.isOnSale).text }}
                          </VChip>
                          <SwitchEditable
                            v-else
                            v-model:value="product.isOnSale"
                            enabled-text="На продаже"
                            disabled-text="Снят с продажи"
                            field="isOnSale"
                            api="shop/product/change-sale-status"
                            :payload="{
                              shopId: product.shopId,
                              productId: product.productId,
                            }"
                          />
                        </div>
                        <div
                          v-if="product.dampingLevel && product.isOnSale"
                          class="text-right mt-1"
                        >
                          <ProductDampingLevel
                            :damping-level="product.dampingLevel"
                          />
                        </div>
                      </div>
                    </div>
                    <div class="mt-4">
                      <div
                        v-for="(city, indexCity) in filterBuyed(product.cities)"
                        :key="indexCity"
                        class="shopProduct__city px-4 py-2 align-center shopProduct__grid"
                        :class="{
                          shopProduct__grid__useXml: selectedShop.isUseXml,
                          'mt-3': indexCity !== 0,
                        }"
                      >
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Город / место
                          </div>
                          <div class="d-flex align-center text-no-wrap">
                            <span
                              class="pr-1 text-link"
                              @click="
                                getDetourInfo(
                                  product.productId,
                                  city.cityId,
                                  city.cityName
                                )
                              "
                            >
                              {{ city.cityName }}
                            </span>
                            <VChip
                              v-if="product.isBotEnabled"
                              size="x-small"
                              :color="resolvePosition(city.pos)"
                            >
                              {{ city.pos ? city.pos : '?' }}
                            </VChip>
                          </div>
                        </div>
                        <div
                          v-if="selectedShop.isUseXml"
                          class="shopProduct__city__item"
                        >
                          <div class="shopProduct__mobLabel text-disabled">
                            Предзаказ
                          </div>
                          <InputEditable
                            v-model:value="city.preOrder"
                            available-zero
                            append=" д"
                            format="number"
                            field="preOrder"
                            api="shop/product/city/update"
                            :payload="{
                              id: city.id,
                              shopId: product.shopId,
                              productId: product.productId,
                            }"
                          />
                        </div>
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Цена 1 места
                          </div>
                          {{
                            city.firstPrice
                              ? `${formatNumber(city.firstPrice)} ₸`
                              : '?'
                          }}
                        </div>
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Закуп.цена
                          </div>
                          <InputEditable
                            v-model:value="city.provPrice"
                            not-visible-append-null
                            append=" ₸"
                            format="number"
                            field="provPrice"
                            api="shop/product/city/update"
                            :payload="{
                              id: city.id,
                              shopId: product.shopId,
                              productId: product.productId,
                            }"
                          />
                        </div>
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Цена
                          </div>
                          <div class="d-flex text-no-wrap">
                            <div
                              v-if="!selectedShop.isUseXml"
                              :title="`${
                                city.newPrice ? city.newPrice : city.price
                              } ₸`"
                            >
                              {{ formatNumber(city.price) }} ₸
                            </div>
                            <InputEditable
                              v-else
                              v-model:value="city.price"
                              :title="`${
                                city.newPrice ? city.newPrice : city.price
                              } ₸`"
                              not-visible-append-null
                              append=" ₸"
                              format="number"
                              field="price"
                              api="shop/product/city/update"
                              :payload="{
                                id: city.id,
                                shopId: product.shopId,
                                productId: product.productId,
                              }"
                            />
                            <div v-if="city.provPrice">
                              <span class="pl-1 pr-1">/</span>
                              <MarginSpan
                                :price="city.price"
                                :prov-price="city.provPrice"
                                :commission="
                                  modifyCommission(
                                    product?.currentCommission,
                                    selectedShop.discountCommission
                                  )
                                "
                                :delivery-price="0"
                                :minus-percent-margin="
                                  selectedShop.minusPercentMargin
                                "
                                :use-margin-delivery="
                                  selectedShop.isUseMarginDelivery
                                "
                              />
                            </div>
                          </div>
                        </div>
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Мин.цена
                          </div>
                          <div class="d-flex text-no-wrap">
                            <InputEditable
                              v-model:value="city.minPrice"
                              not-visible-append-null
                              append=" ₸"
                              format="number"
                              field="minPrice"
                              api="shop/product/city/update"
                              :payload="{
                                id: city.id,
                                shopId: product.shopId,
                                productId: product.productId,
                              }"
                            />
                            <div v-if="city.provPrice && city.minPrice">
                              <span class="pl-1 pr-1">/</span>
                              <MarginSpan
                                :price="city.minPrice"
                                :prov-price="city.provPrice"
                                :commission="
                                  modifyCommission(
                                    product?.currentCommission,
                                    selectedShop.discountCommission
                                  )
                                "
                                :delivery-price="product.deliveryPrice"
                                :minus-percent-margin="
                                  selectedShop.minusPercentMargin
                                "
                                :use-margin-delivery="
                                  selectedShop.isUseMarginDelivery
                                "
                              />
                            </div>
                          </div>
                        </div>
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Макс.цена
                          </div>
                          <InputEditable
                            v-model:value="city.maxPrice"
                            not-visible-append-null
                            append=" ₸"
                            format="number"
                            field="maxPrice"
                            api="shop/product/city/update"
                            :payload="{
                              id: city.id,
                              shopId: product.shopId,
                              productId: product.productId,
                            }"
                          />
                        </div>
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Шаг
                          </div>
                          <InputEditable
                            v-model:value="city.step"
                            not-visible-append-null
                            append=" ₸"
                            format="number"
                            field="step"
                            api="shop/product/city/update"
                            :payload="{
                              id: city.id,
                              shopId: product.shopId,
                              productId: product.productId,
                            }"
                          />
                        </div>
                        <div class="shopProduct__city__item">
                          <div class="shopProduct__mobLabel text-disabled">
                            Точки продаж
                          </div>
                          <div
                            v-if="city.points"
                            class="d-flex flex-wrap gap-3 justify-start"
                          >
                            <div
                              v-for="(point, indexPoint) in city.points"
                              :key="indexPoint"
                              class="text-no-wrap d-flex gap-1"
                            >
                              <SwitchEditable
                                v-if="selectedShop.isUseXml"
                                v-model:value="point.isAvailable"
                                :enabled-text="point.name"
                                :disabled-text="point.name"
                                field="isAvailable"
                                api="shop/product/city/change-available-point"
                                :payload="{
                                  id: point?.id,
                                  shopId: product.shopId,
                                  productId: product.productId,
                                  parentCityId: city.id,
                                  pointId: point.pointId,
                                }"
                              />
                              <span
                                v-else
                                :class="`text-${
                                  resolveOfferStatus(point.isAvailable).color
                                }`"
                              >
                                {{ point.name }}
                              </span>
                            </div>
                          </div>
                          <div v-else class="text-secondary">Отсутствуют</div>
                        </div>
                        <div
                          v-if="product.isBotEnabled"
                          class="shopProduct__city__item item__no-border-bottom"
                          style="line-height: 1.2"
                        >
                          <div
                            v-if="selectedShop.isBotDown"
                            class="d-flex gap-1"
                          >
                            <SwitchEditable
                              v-model:value="city.isDownPrice"
                              field="isDownPrice"
                              :payload="{
                                id: city.id,
                                shopId: product.shopId,
                                productId: product.productId,
                              }"
                              api="shop/product/city/update"
                              enabled-text="Пониж."
                              disabled-text="Пониж."
                              disabled-color="disabled"
                            />
                          </div>
                          <div v-else class="text-caption text-warning">
                            Понижение откл.
                          </div>
                          <div v-if="selectedShop.isBotUp" class="d-flex gap-1">
                            <SwitchEditable
                              v-model:value="city.isUpPrice"
                              field="isUpPrice"
                              :payload="{
                                id: city.id,
                                shopId: product.shopId,
                                productId: product.productId,
                              }"
                              api="shop/product/city/update"
                              enabled-text="Повыш."
                              disabled-text="Повыш."
                              disabled-color="disabled"
                            />
                          </div>
                          <div v-else class="text-caption text-warning">
                            Повышение откл.
                          </div>
                        </div>
                        <div
                          v-else
                          class="shopProduct__city__item item__no-border-bottom text-disabled"
                        >
                          Бот отключен
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    class="text-sm pa-3 gap-2 d-flex position-relative tr-shop"
                  >
                    <ProductComment
                      :shop-id="product.shopId"
                      :shop-product-id="product.id"
                      :text="product.comment"
                    />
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
