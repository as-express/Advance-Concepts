<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import SortField from '@/views/components/table/SortField.vue'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import {
  getPaginationData,
  getTableParams,
  saveTableParams,
} from '@/shared/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'

const moduleName = 'halykCategoryCommissionList'

const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const { sendGet } = senderRequest()

const filters = {
  configType: null,
}

const tableParams = reactive(getTableParams(moduleName, filters))

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('halyk/control/category-commision/get-list', tableParams)
  )
  if (requestStatus) {
    const { list, total, pages } = data

    rows.value = list
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
  }
  isPreloader.value = false
}

watchEffect(fetchRows)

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
  tableParams.search = e.target.value
}, 500)

const clearSearch = () => {
  tableParams.pagination.currentPage = 1
  tableParams.search = ''
  fetchRows()
}

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}

const filterItems = [
  {
    label: 'Не указана комиссия',
    value: 'commission',
  },
  {
    label: 'Не указана комиссия с акцией',
    value: 'commissionPromo',
  },
  {
    label: 'Не указана стоимость доставки',
    value: 'deliveryPrice',
  },
]
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard :title="$t('Комиссии HALYK')">
          <VDivider />
          <VCardText class="d-flex flex-wrap gap-4">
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
                :placeholder="$t('Поиск')"
                clearable
                @click:clear="clearSearch"
                @input="onSearch"
              />
            </VResponsive>
            <!-- <VResponsive min-width="250">
              <VSelect
                v-model="tableParams.filter.configType"
                density="compact"
                label="Фильтр"
                clearable
                item-title="label"
                item-value="value"
                clear-icon="tabler-x"
                single-line
                :items="filterItems"
              />
            </VResponsive> -->
            <VSpacer />
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <VTable class="text-no-wrap">
              <thead>
                <tr>
                  <th scope="col" style="width: 5%">
                    <SortField
                      :label="$t('ID')"
                      field="id"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th scope="col">Категория</th>
                  <th scope="col">Картой</th>
                  <th scope="col">Рассрочка 3</th>
                  <th scope="col">Рассрочка 6</th>
                  <th scope="col">Рассрочка 12</th>
                  <th scope="col">Рассрочка 18</th>
                  <th scope="col">Рассрочка 24</th>
                  <th scope="col">Кредит 6</th>
                  <th scope="col">Кредит 12</th>
                  <th scope="col">Кредит 24</th>
                  <th scope="col">Доставка город</th>
                  <th scope="col">Доставка межгород</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in rows" :key="row.id">
                  <td style="width: 5%">
                    <span class="font-weight-semibold">{{ row.id }}</span>
                  </td>
                  <td style="width: 65%">
                    <div class="small mb-25">
                      <div
                        v-if="row.parentTopName"
                        class="d-flex align-center gap-1"
                      >
                        {{ row.parentTopName }}
                        <VIcon icon="tabler-chevron-right" size="12" />
                        {{ row.parentName }}
                      </div>
                    </div>
                    <div class="font-weight-semibold">
                      {{ row?.category?.categoryName }}
                    </div>
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.acquiring"
                      append=" %"
                      format="float"
                      field="acquiring"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.commissionInstallment3"
                      append=" %"
                      format="float"
                      field="commissionInstallment3"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.commissionInstallment6"
                      append=" %"
                      format="float"
                      field="commissionInstallment6"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.commissionInstallment12"
                      append=" %"
                      format="float"
                      field="commissionInstallment12"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.commissionInstallment18"
                      append=" %"
                      format="float"
                      field="commissionInstallment18"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.commissionInstallment24"
                      append=" %"
                      format="float"
                      field="commissionInstallment24"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.comissionCredit6"
                      append=" %"
                      format="float"
                      field="comissionCredit6"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.comissionCredit12"
                      append=" %"
                      format="float"
                      field="comissionCredit12"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.comissionCredit24"
                      append=" %"
                      format="float"
                      field="comissionCredit24"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.deliveryPriceLocal"
                      append=" ₸"
                      format="float"
                      field="deliveryPriceLocal"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                  <td style="width: 10%">
                    <InputEditable
                      v-model:value="row.deliveryPriceIntercity"
                      append=" ₸"
                      format="float"
                      field="deliveryPriceIntercity"
                      api="halyk/control/category-commision/form"
                      :payload="{ shopTypeId: 'kaspi', categoryId: row.categoryId }"
                      not-visible-append-null
                    />
                  </td>
                </tr>
              </tbody>
              <TableRowsNotFound v-if="!rows.length" :colspan="6" />
            </VTable>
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
  </section>
</template>

<route lang="yaml">
meta:
  action: MarketplaceKaspiCategoryCommissionForm
  subject: Marketplace
</route>
