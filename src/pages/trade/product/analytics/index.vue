<script setup lang="ts">
import debounce from 'lodash.debounce'
import { ref, reactive, computed, watchEffect } from 'vue'
import { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import { getPaginationData, getTableParams, saveTableParams } from '@/shared/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import SortField from '@/views/components/table/SortField.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import formatUtils from '@/shared/format.utils'
import { TABLE_MODULE } from '@/shared/table/consts'
import ProductAnalyticsFilterDrawer from '@/views/trade/product/analytics/ProductAnalyticsFilterDrawer.vue'
import AuthorizedTable from '@/views/components/table/AuthorizedTable.vue'
import MockTable from '@/views/components/table/MockTable.vue'
import {TOP_CATEGORIES} from '../consts'
import { getUserData } from '@/app/router/utils'

const { formatNumber } = formatUtils()

const moduleName = TABLE_MODULE.PRODUCT_ANALYTICS

const isFormDrawerVisible = ref(false)
const firstLoad = ref(false)
const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])
let isAuthorized = ref(true)
const { sendGet, sendPost } = senderRequest()
const totalPrice = ref(0)
const filterList = ref([])
const rangeList = ref()
const favoriteProductsList = ref([])
const showFavoriteProducts = ref(false); 
const topCategories = ref()
const topCategoryParams = ref({
    sort: {
      sortBy: "orderCount",
      isSortDesc: true,
    },
    filter: {
      topCategory: [] as string[], 
      categoryType: [] as string[], 
      orderCount: [] as number[],
      price: [] as number[],
      seller: [] as number[],
      review: [] as number[],
      turnover: [] as number[],
    },
    pagination: {perPage: 10, currentPage: 1},
});


const filter = {
  category: [],
  brand: [],
  brandType: [],
  categoryType: [],
  topCategory: [],
  // rating: [],
}

const tableParams = reactive(getTableParams(moduleName, filter))
 
const userData = reactive(getUserData())

const minimiseRangeBounds = (range: object) => {
  let tempRange = {}
  for (const key in range) {
    if(range[key] < 0 ) tempRange[key] = 0;
    else tempRange[key] = range[key];
  }
  return tempRange;
}

const fetchRows = async () => {
  isPreloader.value = true
  saveTableParams(moduleName, tableParams)
   prepareTopCategoryParams()
  const { requestStatus, data } = <RequestResult> await sendGet('product-analytics/get-list', topCategories && topCategories.value ? topCategoryParams.value : tableParams)
  if (requestStatus) {
    const { list, total, pages, filters, range, isUseAnalytics } = data
    isAuthorized = isUseAnalytics;
    rows.value = list 
    filterList.value = filters
    rangeList.value = minimiseRangeBounds(range),
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
    firstLoad.value = true
  }
  isPreloader.value = false
}

const prepareTopCategoryParams = () => {
  if (topCategories && topCategories.value) {
    topCategoryParams.value.sort.sortBy = "orderCount";
    topCategoryParams.value.sort.isSortDesc = true;
    topCategoryParams.value.filter.topCategory[0] = topCategories.value;
    topCategoryParams.value.filter.orderCount = tableParams.filter.orderCount;
    topCategoryParams.value.filter.price = tableParams.filter.price;
    topCategoryParams.value.filter.seller = tableParams.filter.seller;
    topCategoryParams.value.filter.review = tableParams.filter.review;
    topCategoryParams.value.filter.turnover = tableParams.filter.turnover;

    topCategoryParams.value.pagination.currentPage = tableParams.pagination.currentPage;
    topCategoryParams.value.pagination.perPage = tableParams.pagination.perPage;

    if (topCategories.value === 'Товары месяца') {
      topCategoryParams.value.filter.topCategory[0] = '';
      topCategoryParams.value.filter.categoryType = [];
    }

    if (topCategories.value === 'Открытые категории') {
      topCategoryParams.value.filter.topCategory[0] = '';
      topCategoryParams.value.filter.categoryType[0] = topCategories.value;
    }
  }
};



const fetchRowsForFavoriteProducts = async () => {
  isPreloader.value = true;

  if (showFavoriteProducts.value) {
    fetchRows(); 
    showFavoriteProducts.value = false; 
  } else {
    const { requestStatus, data } = <RequestResult> await sendGet('/product-analytics/favorite-product/get-list', { partnerId: userData.partnerId.toString() });
      if (requestStatus) {
        rows.value = data.list
        showFavoriteProducts.value = true; 
      }
    }
  isPreloader.value = false;
}

const updateFavoriteProducts = async () => {
  isPreloader.value = true
  const { requestStatus, data } = <RequestResult> await sendGet('/product-analytics/favorite-product/get-list', {partnerId:  userData.partnerId.toString() });
  
  if(requestStatus) {
    favoriteProductsList.value = data.list
    if (showFavoriteProducts.value) rows.value = data.list
  }
   
  isPreloader.value = false
}

watchEffect(fetchRows)
watchEffect(updateFavoriteProducts)

watchEffect(() => {
  if (tableParams.pagination.currentPage > totalPages.value)
    tableParams.pagination.currentPage = totalPages.value
})

const paginationData = computed(() => {
  return getPaginationData(rows.value.length, tableParams.pagination.currentPage, tableParams.pagination.perPage, totalRows.value)
})

const searchQuery = ref(tableParams.search)

const onSearch = debounce(e => {
  const value = e.target.value.trim();
  if(value !== '') tableParams.search = e.target.value.trim();
}, 500);

const onSorted = ({ sortBy, isSortDesc }) => {
  isPreloader.value = true
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
  fetchRows()
  isPreloader.value = true
}

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}

const updateRange = (range: any) => {
  tableParams.filter = { ...tableParams.filter, ...range }

  // tableParams.pagination.currentPage = 1
  // tableParams.filter = filters
  // fetchRows()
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
  tableParams.search = '';
}

const selectTopCategory = (topCategory) => {
  clearFilter();
  if (topCategories.value === topCategory.title) {
    topCategories.value = null;
  } else {
    topCategories.value = topCategory.title;
  }
};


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
                :class="['ma-3 p-4 d-flex flex-column justify-space-between', { 'bg-primary': topCategories === topCategory.title }, { 'on-hover': isHovering }]"
                height="175px"
                width="175px"
                @click="selectTopCategory(topCategory)"
                :disabled="isPreloader"
                style="border: 0.1px solid  !important;"
                variant="outlined"
                justify="space-between"
              >
                <VImg
                  :src="topCategory.icon"
                  height="130px"
                  width="130px"
                />
                <VCardText class="text-caption font-weight-bold pa-0" align="center">
                  {{ topCategory.title }}
                </VCardText>
              </VCard>
            </VHover>
          </VSlideGroupItem>
        </VSlideGroup>
          <VCardText class="pt-3">
            <div class="mb-3 text-warning">
              Хотите посмотреть определенный товар? Скопируйте с KASPI код товара и вставьте в поиск, пример: 109805124
            </div>
            <div class="d-flex flex-wrap gap-4">
              <div style="width: 80px;">
                <VSelect v-model="tableParams.pagination.perPage" density="compact" variant="outlined"
                  :items="[10, 20, 30, 50]" />
              </div>
              <VResponsive min-width="250">
                <VTextField 
                  v-model="searchQuery"
                  prepend-inner-icon="tabler-search"
                  placeholder="Поиск"
                  clearable
                  @click:clear="clearSearch"
                  @input="onSearch" />
              </VResponsive>
              <VSpacer />
              <VBtn  :variant="showFavoriteProducts ? 'flat' : 'outlined'" color="primary"  prepend-icon="mdi-star" @click="fetchRowsForFavoriteProducts()">
                Избранные
              </VBtn>
              <VBtn variant="outlined" color="primary" prepend-icon="tabler-filter" @click="isFormDrawerVisible = true">
                Фильтр
              </VBtn>
            </div>
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <component :is="isAuthorized? AuthorizedTable : MockTable" 
            :rows="rows" 
            :tableParams = "tableParams" 
            :favoriteProductsList="favoriteProductsList"
            @fetch-favorites="updateFavoriteProducts()"
            @sorted="onSorted"
            @change="(buyAnalytics())" 
            @fetchRows ="fetchRows()"/>
            
            <TablePreloader v-if="isPreloader" />
          </div>
          <VCardText class="d-flex align-center flex-wrap justify-space-between gap-4 py-3 px-5">
            <span class="text-sm text-disabled">
              {{ paginationData }}
            </span>

            <VPagination v-model="tableParams.pagination.currentPage" size="small" :total-visible="5"
              :length="totalPages" />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
    <ProductAnalyticsFilterDrawer v-if="firstLoad" v-model:isDrawerOpen="isFormDrawerVisible"
      :selected-filters="tableParams.filter" :filters="filterList" :range="rangeList" :is-preloader="isPreloader"
      @clear-filter="clearFilter" @update-range="updateRange" />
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