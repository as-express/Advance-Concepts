<script setup lang="ts">
import debounce from 'lodash.debounce'
import { ref, reactive, computed, watchEffect } from 'vue'
import { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import {
  getPaginationData,
  getTableParams,
  saveTableParams,
} from '@/shared/table/service'
import { TABLE_MODULE } from '@/shared/table/consts'
import ProductAnalyticsFilterDrawer from '@/views/trade/product/analytics/ProductAnalyticsFilterDrawer.vue'
import AuthorizedTable from '@/views/components/table/AuthorizedTable.vue'
import MockTable from '@/views/components/table/MockTable.vue'
import { TOP_CATEGORIES } from '../consts'
import { getUserData } from '@/app/router/utils'
import AnalyticsFavoriteProductDialog from '@/views/components/AnalyticsFavoriteProductDialog.vue'

const user = getUserData()
const moduleName = TABLE_MODULE.PRODUCT_ANALYTICS

const isFormDrawerVisible = ref(false)
const firstLoad = ref(false)
const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])
let isAuthorized = ref(true)
const { sendGet, sendPost } = senderRequest()
const filterList = ref([])
const rangeList = ref()
const favoriteProductsList = ref([])
const showFavoriteProducts = ref(false)
const topCategories = ref()
const isSelectingTopCategory = ref(false)
const syncProductTag = ref('')
const syncProductTags = ref([])

const addTag = () => {
  if (
    syncProductTag.value.trim() &&
    !syncProductTags.value.includes(syncProductTag.value.trim())
  ) {
    syncProductTags.value.push(syncProductTag.value.trim())
    syncProductTag.value = ''
  }
}

const removeTag = (index) => {
  syncProductTags.value.splice(index, 1)
}

const syncProducts = async () => {
  if (!syncProductTags.value.length) return
  isPreloader.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendPost('product-analytics/sync-products', {
      productIds: syncProductTags.value,
    })
  )
  if (requestStatus) {
    syncProductTags.value = []
    syncProductTag.value = ''
  }
  isPreloader.value = false
}

const filter = {
  category: [],
  brand: [],
  brandType: [],
  categoryType: [],
  topCategory: [],
}

const tableParams = reactive(getTableParams(moduleName, filter))

const userData = reactive(getUserData())

const minimiseRangeBounds = (range: object) => {
  let tempRange = {}
  for (const key in range) {
    if (range[key] < 0) tempRange[key] = 0
    else tempRange[key] = range[key]
  }
  return tempRange
}

const fetchRows = async () => {
  isPreloader.value = true
  saveTableParams(moduleName, tableParams)
  const { requestStatus, data } = <RequestResult>(
    await sendGet('product-analytics/get-list', tableParams)
  )
  if (requestStatus) {
    const { list, total, pages, filters, range, isUseAnalytics } = data
    isAuthorized = isUseAnalytics
    rows.value = list
    filterList.value = filters
    ;(rangeList.value = minimiseRangeBounds(range)),
      (totalPages.value = pages !== 0 ? pages : 1)
    totalRows.value = total
    firstLoad.value = true
  }
  isPreloader.value = false
}

const handleFavoriteProducts = async (show: boolean) => {
  showFavoriteProducts.value = show
}

const updateFavoriteProducts = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('/product-analytics/favorite-product/get-list', {
      partnerId: userData.partnerId.toString(),
    })
  )

  if (requestStatus) {
    favoriteProductsList.value = data.list
  }
}

watchEffect(() => {
  if (!isSelectingTopCategory.value) {
    fetchRows()
  }
})
watchEffect(updateFavoriteProducts)

watchEffect(() => {
  if (tableParams.pagination.currentPage > totalPages.value)
    tableParams.pagination.currentPage = totalPages.value
})

const paginationData = computed(() => {
  return getPaginationData(
    rows.value.length,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    totalRows.value,
  )
})

const searchQuery = ref(tableParams.search)

const onSearch = debounce((e) => {
  const value = e.target.value.trim()
  if (value !== '') tableParams.search = e.target.value.trim()
}, 500)

const onSorted = ({ sortBy, isSortDesc }) => {
  isPreloader.value = true
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
  fetchRows()
  isPreloader.value = true
}

const updateRange = (range: any) => {
  tableParams.filter = { ...tableParams.filter, ...range }
}

const buyAnalytics = async () => {
  // saveTableParams(moduleName, tableParams)
  // isPreloader.value = true
  // const { requestStatus, data } = <RequestResult> await sendPost('product-analytics/buy', 'rr')
  // if (requestStatus) {
  //   console.log(data)
  // }
  // isPreloader.value = false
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
}

const selectTopCategory = async (topCategory) => {
  isSelectingTopCategory.value = true
  tableParams.pagination.currentPage = 1
  searchQuery.value = ''
  tableParams.search = ''
  if (topCategories.value === topCategory.title) {
    topCategories.value = null
    tableParams.topCategory = null
    tableParams.sort.sortBy = 'id'
    tableParams.sort.isSortDesc = false
  } else {
    topCategories.value = topCategory.title
    tableParams.topCategory = topCategory.value
    tableParams.sort.sortBy = 'orderCount'
    tableParams.sort.isSortDesc = true
  }
  await nextTick()
  isSelectingTopCategory.value = false
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Аналитика товаров">
          <VDivider />
          <VCardText class="text-caption px-6 py-2 font-weight-bold">
            ТОП 100 ТОВАРОВ
          </VCardText>
          <VSlideGroup
            v-model="topCategories"
            selected-class="bg-primary"
            show-arrows
            class="px-3"
          >
            <VSlideGroupItem
              v-for="topCategory in TOP_CATEGORIES"
              :key="topCategory.title"
            >
              <VHover v-slot:default="{ isHovering, props }" close-delay="200">
                <VCard
                  :elevation="isHovering ? 16 : 2"
                  :class="[
                    'ma-3 p-4 d-flex flex-column justify-space-between',
                    {
                      'bg-primary':
                        tableParams.topCategory === topCategory.value,
                    },
                    { 'on-hover': isHovering },
                  ]"
                  height="175px"
                  width="175px"
                  @click="selectTopCategory(topCategory)"
                  :disabled="isPreloader"
                  style="border: 0.1px solid !important"
                  variant="outlined"
                  justify="space-between"
                >
                  <VImg :src="topCategory.icon" height="130px" width="130px" />
                  <VCardText
                    class="text-caption font-weight-bold pa-0"
                    align="center"
                  >
                    {{ topCategory.title }}
                  </VCardText>
                </VCard>
              </VHover>
            </VSlideGroupItem>
          </VSlideGroup>
          <VCardText
            v-if="user.role === 'SUPERADMIN' || user.role === 'MANAGER'"
          >
            <VRow no-gutters>
              <VCol cols="12" md="4" class="mb-2">
                <VTextField
                  v-model="syncProductTag"
                  label="Синхронизация товара"
                  placeholder="Напишите productId и Enter"
                  @keyup.enter="addTag"
                  clearable
                  density="compact"
                  hide-details
                ></VTextField>
              </VCol>

              <VRow no-gutters>
                <VCol>
                  <VChipGroup>
                    <VChip
                      v-for="(tag, index) in syncProductTags"
                      :key="index"
                      closable
                      @click:close="removeTag(index)"
                      class="mr-1"
                    >
                      {{ tag }}
                    </VChip>
                  </VChipGroup>
                </VCol>
              </VRow>

              <VCol cols="12" md="auto" class="text-start text-md-left">
                <VBtn
                  block
                  md="auto"
                  variant="outlined"
                  color="primary"
                  @click="syncProducts"
                >
                  Синхронизировать
                </VBtn>
              </VCol>
            </VRow>
          </VCardText>
          <VCardText class="pt-3">
            <div class="mb-3 text-warning">
              Хотите посмотреть определенный товар? Скопируйте с KASPI код
              товара и вставьте в поиск, пример: 109805124
            </div>
            <div class="d-flex flex-wrap gap-4">
              <div style="width: 80px">
                <VSelect
                  v-model="tableParams.pagination.perPage"
                  density="compact"
                  variant="outlined"
                  :items="[10, 20, 30, 50]"
                />
              </div>
              <VResponsive min-width="250">
                <VTextField
                  v-model="searchQuery"
                  prepend-inner-icon="tabler-search"
                  placeholder="Поиск"
                  clearable
                  @click:clear="clearSearch"
                  @input="onSearch"
                />
              </VResponsive>
              <VSpacer />
              <VBtn
                variant="outlined"
                color="primary"
                prepend-icon="mdi-star"
                @click="handleFavoriteProducts(!showFavoriteProducts)"
              >
                Избранные
              </VBtn>
              <VBtn
                variant="outlined"
                color="primary"
                prepend-icon="tabler-filter"
                @click="isFormDrawerVisible = true"
              >
                Фильтр
              </VBtn>
            </div>
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <component
              :is="isAuthorized ? AuthorizedTable : MockTable"
              :rows="rows"
              :tableParams="tableParams"
              :favoriteProductsList="favoriteProductsList"
              @fetch-favorites="updateFavoriteProducts()"
              @sorted="onSorted"
              @change="buyAnalytics()"
              @fetchRows="fetchRows"
            />

            <TablePreloader v-if="isPreloader" />
          </div>
          <VCardText
            class="d-flex align-center flex-wrap justify-space-between gap-4 py-3 px-5"
          >
            <span class="text-sm text-disabled">
              {{ paginationData }}
            </span>

            <VPagination
              v-model="tableParams.pagination.currentPage"
              size="small"
              :total-visible="5"
              :length="totalPages"
            />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
    <ProductAnalyticsFilterDrawer
      v-if="firstLoad"
      v-model:isDrawerOpen="isFormDrawerVisible"
      :selected-filters="tableParams.filter"
      :filters="filterList"
      :range="rangeList"
      :is-preloader="isPreloader"
      @clear-filter="clearFilter"
      @update-range="updateRange"
      :top-category="topCategories || ''"
    />
    <AnalyticsFavoriteProductDialog
      :showFavoriteProduct="showFavoriteProducts"
      :rows="favoriteProductsList"
      @handleFavoriteProducts="handleFavoriteProducts"
      @fetch-favorites="updateFavoriteProducts()"
    />
  </section>
</template>

<route lang="yaml">
meta:
  action: ProductAnalyticsRead
  subject: ProductAnalytics
</route>

<style lang="scss" scoped>
.img-fill {
  object-fit: fill;
}
</style>
