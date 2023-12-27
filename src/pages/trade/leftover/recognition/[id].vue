<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import { getPaginationData, getTableParams, saveTableParams } from '@/plugins/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import RecognitionModal from '@/views/trade/integration/leftover/RecognitionModal.vue'
import formatUtils from '@/plugins/format.utils'
import { TABLE_MODULE } from '@/plugins/table/consts'

const { formatNumber } = formatUtils()

const moduleName = TABLE_MODULE.LEFTOVER_PRODUCT

const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const isRecognitionDialogOpen = ref(false)

const router = useRoute()
const leftoverId: any = router.params.id
const intLeftoverId = parseInt(leftoverId)

const {
  sendGet,
} = senderRequest()

const filters = {
  status: null,
}

const tableParams = reactive(getTableParams(moduleName, filters))

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('leftover-product/get-list', { ...tableParams, leftoverId })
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
  return getPaginationData(rows.value.length, tableParams.pagination.currentPage, tableParams.pagination.perPage, totalRows.value)
})

const searchQuery = ref(tableParams.search)

const onSearch = debounce(e => {
  tableParams.search = e.target.value
}, 500)

const recognitionProduct = ref()

const selectRecognition = (id: number, name: string) => {
  recognitionProduct.value = {
    id,
    name,
  }
  isRecognitionDialogOpen.value = true
}

const closeRecognitionModal = () => {
  isRecognitionDialogOpen.value = false
}

const filterDetectedItem = [
  {
    label: 'Распознан',
    value: true,
  },
  {
    label: 'Не распознан',
    value: false,
  },
]
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Товары из прайса">
          <VDivider />
          <VCardText class="d-flex flex-wrap gap-4">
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

            <VResponsive
              min-width="250"
            >
              <VSelect
                v-model="tableParams.filter.status"
                density="compact"
                label="Фильтр по статусу"
                clearable
                item-title="label"
                item-value="value"
                clear-icon="tabler-x"
                single-line
                :items="filterDetectedItem"
              />
            </VResponsive>
            <VSpacer />
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <VTable class="text-no-wrap">
              <thead>
                <tr>
                  <th scope="col">
                    ID
                  </th>
                  <th scope="col">
                    Название
                  </th>
                  <th
                    scope="col"
                  >
                    Опт. цена
                  </th>
                  <th
                    scope="col"
                  >
                    Цена
                  </th>
                  <th
                    scope="col"
                  >
                    Мин. цена
                  </th>
                  <th scope="col">
                    Предзаказ
                  </th>
                  <th scope="col">
                    Наличие
                  </th>
                  <th scope="col">
                    РРЦ
                  </th>
                  <th scope="col">
                    Статус
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in rows"
                  :key="row.id"
                >
                  <td>
                    {{ row.id }}
                  </td>
                  <td class="font-weight-semibold">
                    <div>{{ row.name }}</div>
                    <div
                      v-if="row.productId"
                      class="text-secondary"
                    >
                      {{ row.productId }} - {{ row.productName }}
                    </div>
                    <div
                      v-else
                      class="text-error"
                    >
                      Не распознан
                    </div>
                  </td>
                  <td>
                    {{ formatNumber(row.provPrice) }} ₸
                  </td>
                  <td>
                    {{ formatNumber(row.price) }} ₸
                  </td>
                  <td>
                    {{ formatNumber(row.minPrice) }} ₸
                  </td>
                  <td>
                    {{ row.preOrder }}
                  </td>
                  <td>
                    {{ formatNumber(row.quantity) }}
                  </td>
                  <td>
                    {{ formatNumber(row.rrc) }}
                  </td>
                  <td>
                    <a
                      v-if="!row.productId"
                      class="text-link font-weight-semibold"
                      @click="selectRecognition(row.id, row.name)"
                    >Распознать</a>
                    <span
                      v-else
                      class="text-success font-weight-semibold"
                    >Распознан</span>
                  </td>
                </tr>
              </tbody>
              <TableRowsNotFound
                v-if="!rows.length"
                :colspan="9"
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
    <RecognitionModal
      v-if="isRecognitionDialogOpen"
      :leftover-id="intLeftoverId"
      :product="recognitionProduct"
      @close="closeRecognitionModal"
      @update="fetchRows"
    />
  </section>
</template>

<style lang="scss">
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}

.shopConfig {
  flex: 1 1 300px;
}
.shopBlur {
  filter: blur(7px);
}
</style>

<route lang="yaml">
meta:
  action: LeftoverForm
  subject: Leftover
  navActiveLink: trade-leftover
</route>
