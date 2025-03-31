<script setup lang="ts">
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'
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
import ProductsSearchBar from '@/views/components/trade/product/ProductsSearchBar.vue'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import PaginationWithInput from '@/@core/components/PaginationWithInput.vue'
import IShop from '@/entities/trade/shop/IShop'

const moduleName = TABLE_MODULE.KASPI_REVIEW_INSTRUCTIONS
const store = useTradeProductStore()

const isPreloader = ref(false)
const totalRows = ref(0)
const totalPages = ref(1)
const filterList = ref([])
const activeFilter = ref(false)
const isOpen = ref(true)
const selectedShopId = ref()


const isFirstLoadCompleted = ref(false)

const isProductFilterDrawerOpen = ref(false)

const { sendGet, sendPost } = senderRequest()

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
  comment: [],
  isFavourite: [],
}

interface Emit {
  (e: 'close'): void
}
const emit = defineEmits<Emit>()

const close = () => {
  emit('close')
}

const props = defineProps<{
  shop: IShop;
}>()
const tableParams = reactive(getTableParams(moduleName, filter))
const searchQuery = computed({
  get: () => tableParams.search,
  set: (value) => {
    tableParams.search = value;
  },
});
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
    await sendGet('shop/product/get-list-instructions', { ...tableParams, shopId: props.shop.id })
  )

  if (requestStatus) {
    store.setShops(data.shops)
    store.setSelectedShop(data.selectedShop)
    store.setProducts(data.list)
    totalPages.value = data.pages !== 0 ? data.pages : 1
    totalRows.value = data.total
    filterList.value = data.filters
    selectedShopId.value = data.selectedShop.id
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


const addProductInstruction = async (productId: string, text: string | undefined) => {
  if (!text) return
  isPreloader.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/product/add-product-instruction', { shopId: selectedShopId.value, productId: productId, text: text })
  )
  isPreloader.value = false
}

const deleteProductInstruction = async (product: any) => {
  isPreloader.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/product/delete-product-instruction', { shopId: selectedShopId.value, productId: product.productId })
  )
  if (requestStatus) {
    product.instructionText = ''
  }
  isPreloader.value = false
}

</script>

<template>
  <VDialog v-model="isOpen" persistent width="600">
    <DialogCloseBtn @click="close" />
    <VCard class="pa-5">
      <div v-if="store.shops.length">
        <VRow>
          <VCol cols="12" md="12">
            <VRow>
              <VCol cols="12" md="12">
                <h2 class=" d-flex align-center gap-3 font-weight-semibold">
                  Инструкция для товара будет отправлена сразу после уведомления о выдаче заказа.
                </h2>
              </VCol>
              <VCol cols="12" lg="12">
                <VCard>
                  <VRow class="pa-4">
                    <VCol cols="12" md="12">
                      <div class="d-flex">
                        <VTextField
                        :model-value="searchQuery"
                        prepend-inner-icon="tabler-search"
                          placeholder="Поиск по названию, артикулу, категории, бренду"
                          clearable
                          @update:modelValue="handleSearch"
                          @click:clear="handleClearSearch"
                        />
                        <div class="ml-2 d-lg-block" style="width: 80px">
                          <VSelect
                            variant="outlined"
                            density="compact"
                            :items="[10, 20, 30, 50, 100]"
                            :value="tableParams.pagination.perPage"
                            @update:model-value="handlePerPageChange"
                          />
                        </div>
                        <VSpacer />
                      </div>
                    </VCol>
                  </VRow>
                  <VDivider />
                </VCard>
              </VCol>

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

                  <VLazy
                    v-for="(product, indexProduct) in store.products"
                    :key="indexProduct"
                    unrender="true"
                    :min-height="100"
                    class="mt-2 pa-2"
                  >
                  <VCard class="pa-2">
                    <div>
                      <div class="d-flex">
                        <ProductImage :img="product?.thumbnailUrl" />
                        <div class="ml-1">
                        <ProductTitle
                          :id="product?.productId"
                          :name="product?.productName"
                        />
                        <div
                          class="text-secondary d-flex gap-1 flex-wrap"
                          style="font-size: 12px"
                        >
                          <span>{{
                            product?.categoryName ? product?.categoryName : 'Неизвестна'
                          }}</span>
                          /
                          <span>{{
                            product?.brandName ? product?.brandName : 'Неизвестен'
                          }}</span>
                          /
                          <span>{{ product?.productId }}</span>
                        </div>
                        <div class="text-disabled" style="font-size: 12px">
                          Артикул: {{ product?.sku }}
                        </div>
                      </div>
                    </div>
                    <!-- <VTextField
                      v-model="product.instructionText"  
                      label="Добавить инструкцию"
                      clearable
                      auto-grow
                      class="mt-2"
                    /> -->
                    <VTextarea variant="outlined" v-model="product.instructionText" clearable label="Инструкция" class="mt-3"/>


                    <div class="ma-2">
                      <VBtn @click="addProductInstruction(product.productId, product.instructionText)" color="primary" class="mr-2" size="small" :disabled="!product.instructionText">
                        Добавить
                      </VBtn>
                      <VBtn @click="deleteProductInstruction(product)" color="error" size="small" :disabled="!product.instructionText">
                        Удалить
                      </VBtn>
                    </div>
                    </div>
                  </VCard>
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
      </div>
      <PreloaderCircular v-else class="mt-8" />
    </VCard>
  </VDialog>
</template>

