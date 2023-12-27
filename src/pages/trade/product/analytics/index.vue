<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import { getPaginationData, getTableParams, saveTableParams } from '@/plugins/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import SortField from '@/views/components/table/SortField.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import formatUtils from '@/plugins/format.utils'
import { TABLE_MODULE } from '@/plugins/table/consts'
import ProductAnalyticsFilterDrawer from '@/views/trade/product/analytics/ProductAnalyticsFilterDrawer.vue'

const { formatNumber } = formatUtils()

const moduleName = TABLE_MODULE.PRODUCT_ANALYTICS

const isFormDrawerVisible = ref(false)
const firstLoad = ref(false)
const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const {
  sendGet,
} = senderRequest()

const filterList = ref([])
const rangeList = ref()

const filter = {
  category: [],
  brand: [],

  // rating: [],
}

const tableParams = reactive(getTableParams(moduleName, filter))

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('product-analytics/get-list', tableParams)
  if (requestStatus) {
    const { list, total, pages, filters, range } = data

    rows.value = list
    filterList.value = filters
    rangeList.value = range
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
    firstLoad.value = true
  }
  isPreloader.value = false
}

watchEffect(fetchRows)

watchEffect(() => {
  if (tableParams.pagination.currentPage > totalPages.value)
    tableParams.pagination.currentPage = totalPages.value
})

const paginationData = computed(() => {
  return getPaginationData(rows.value.length, tableParams.pagination.currentPage, tableParams.pagination.perPage, totalRows.value)
})

const searchQuery = ref(tableParams.search)

const onSearch = debounce(e => {
  tableParams.search = e.target.value
}, 500)

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}

const updateRange = (range: any) => {
  console.log(range)
  tableParams.filter = { ...tableParams.filter, ...range }

  // tableParams.pagination.currentPage = 1
  // tableParams.filter = filters
  // fetchRows()
}

const clearFilter = () => {
  tableParams.pagination.currentPage = 1
  searchQuery.value = ''
  tableParams.search = ''
  tableParams.filter = {
    ...filter,
  }
}
</script>

<template>
  <section>
    <VAlert
      class="mb-5 font-weight-bold"
      color="success"
      variant="tonal"
    >
      Предлагаем Вашему вниманию аналитику по всем товарам на KASPI абсолютно бесплатно для наших партнеров 🥰<br>
      Справа есть превосходный фильтр для Вашего удобства, по которому Вы сможете найти товары по любым параметрам.<br>
      Также Вы можете воспользоваться поиском, указав необходимое название товара.
    </VAlert>
    <VRow>
      <VCol cols="12">
        <VCard title="Аналитика товаров">
          <VDivider />
          <VCardText class="pt-3">
            <div class="mb-3 text-warning">
              Хотите посмотреть определенный товар? Скопируйте с KASPI код товара и вставьте в поиск, пример: 109805124
            </div>
            <div class="d-flex flex-wrap gap-4">
              <div
                style="width: 80px;"
              >
                <VSelect
                  v-model="tableParams.pagination.perPage"
                  density="compact"
                  variant="outlined"
                  :items="[10, 20, 30, 50]"
                />
              </div>
              <VResponsive
                min-width="250"
              >
                <VTextField
                  v-model="searchQuery"
                  prepend-inner-icon="tabler-search"
                  placeholder="Поиск"
                  clearable
                  @input="onSearch"
                />
              </VResponsive>
              <VSpacer />
              <VBtn
                v-if="1 === 2"
                variant="outlined"
                color="info"
                prepend-icon="tabler-database-export"
                size="small"
              >
                Экспорт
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
            <VTable>
              <thead class="text-no-wrap">
                <tr>
                  <th
                    scope="col"
                  >
                    Товар
                  </th>
                  <th
                    scope="col"
                  >
                    Категория
                  </th>
                  <th
                    scope="col"
                  >
                    Бренд
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Цена"
                      field="price"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Продавцы"
                      field="sellerCount"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Продажи за 30 д."
                      field="orderCount"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Оборот за 30 д."
                      field="turnover"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Отзывы"
                      field="reviewCount"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Рейтинг"
                      field="rating"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in rows"
                  :key="row.id"
                >
                  <td style="max-width:280px">
                    <div
                      class="d-flex align-center"
                    >
                      <div class="mr-3">
                        <VAvatar
                          rounded="sm"
                          size="54"
                        >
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
                      {{ row.category.categoryName }}
                    </div>
                    <div class="mt-1 text-caption">
                      {{ row.category.root.categoryName }}
                    </div>
                    <div
                      v-if="row.categoryCommission"
                      class="text-caption"
                    >
                      Комиссия: {{ row.categoryCommission.commission }}% / {{ row.categoryCommission.commissionPromo }}%
                    </div>
                  </td>
                  <td>
                    <div
                      v-if="row.brand"
                      class="text-no-wrap"
                    >
                      {{ row.brand.brandName }}
                    </div>
                    <div
                      v-else
                      class="text-secondary"
                    >
                      Неизвестен
                    </div>
                  </td>
                  <td class="text-no-wrap">
                    <span v-if="row.sellerCount > 0">{{ formatNumber(row.price) }} ₸</span>
                    <span
                      v-else
                      class="text-error"
                    >Нет продавцов</span>
                  </td>
                  <td class="text-sm">
                    {{ row.sellerCount }}
                  </td>
                  <td>
                    {{ row.orderCount }}
                  </td>
                  <td>
                    {{ formatNumber(row.turnover) }} ₸
                  </td>
                  <td>
                    {{ row.reviewCount }}
                  </td>
                  <td>
                    <div class="d-flex align-center flex-column">
                      <span>{{ row.rating }}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
              <TableRowsNotFound
                v-if="!rows.length"
                text="Товары не найдены"
                :colspan="10"
              />
            </VTable>
            <TablePreloader v-if="isPreloader" />
          </div>
          <VCardText class="d-flex align-center flex-wrap justify-space-between gap-4 py-3 px-5">
            <span
              class="text-sm text-disabled"
            >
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
    />
  </section>
</template>

<route lang="yaml">
meta:
  action: ProductAnalyticsRead
  subject: ProductAnalytics
</route>
