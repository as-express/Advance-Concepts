<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import SortField from '@/views/components/table/SortField.vue'
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import { getPaginationData, getTableParams, saveTableParams } from '@/plugins/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import { TABLE_MODULE, filterBooleanItems } from '@/plugins/table/consts'
import MarginParserInstruction from '@/views/trade/product/margin-parser/MarginParserInstruction.vue'

const moduleName = TABLE_MODULE.MARGIN_PARSER

const isPreloader = ref(true)
const isDeleteEntityId = ref(0)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])
const selectedId = ref(0)

const isConfirmDeleteDialogOpen = ref(false)

const {
  sendGet,
  sendPost,
} = senderRequest()

const filters = {
  status: null,
}

const tableParams = reactive(getTableParams(moduleName, filters))

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('margin-parser/get-list', tableParams)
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

const deleteEntity = (id: number) => {
  selectedId.value = id
  isConfirmDeleteDialogOpen.value = true
}

const deleteConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  isDeleteEntityId.value = selectedId.value

  const { requestStatus } = <RequestResult> await sendPost('ad/delete', {
    id: selectedId.value,
  })

  if (requestStatus) {
    const index = rows.value.findIndex((item: any) => item.id === selectedId.value)
    if (index !== -1) {
      rows.value.splice(index, 1)
      totalRows.value -= 1
    }
  }

  isDeleteEntityId.value = 0
}

const searchQuery = ref(tableParams.search)

const onSearch = debounce(e => {
  tableParams.search = e.target.value
}, 500)

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}

const resolveType = (type: string) => {
  if (type === 'info')
    return 'Информационное'
  if (type === 'warning')
    return 'Важное'
  if (type === 'error')
    return 'Критическое'

  return 'Позитивное'
}
</script>

<template>
  <section>
    <VRow>
      <VCol
        cols="12"
        md="4"
      >
        <MarginParserInstruction />
      </VCol>
      <VCol
        cols="12"
        md="8"
      >
        <VCard :title="'Список прайсов'">
          <VDivider />
          <VCardText class="d-flex flex-wrap gap-4">
            <VResponsive
              min-width="250"
            >
              <VTextField
                v-model="searchQuery"
                prepend-inner-icon="tabler-search"
                :placeholder="'Поиск'"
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
                :items="filterBooleanItems"
              />
            </VResponsive>
            <VBtn
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'trade-product-margin-parser-form-id', params: { id: 'new' } }"
            >
              Добавить
            </VBtn>
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <VTable class="text-no-wrap">
              <thead>
                <tr>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="ID"
                      field="id"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Название
                  </th>
                  <th
                    scope="col"
                  >
                    Информация
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Статус"
                      field="status"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in rows"
                  :key="row.id"
                >
                  <td>
                    <span class="font-weight-semibold">{{ row.id }}</span>
                  </td>
                  <td>
                    <span
                      :class="`text-${row.type}`"
                      class="text-sm"
                    >{{ resolveType(row.type) }}</span>
                  </td>
                  <td class="text-sm">
                    {{ row.text }}
                  </td>
                  <td>
                    <StatusBoolean
                      :status="row.status"
                    />
                  </td>
                  <td
                    class="text-center"
                    style="width: 5rem;"
                  >
                    <VBtn
                      icon
                      size="x-small"
                      color="default"
                      variant="text"
                      :to="{ name: 'control-media-ads-form-id', params: { id: row.id } }"
                    >
                      <VIcon
                        size="20"
                        icon="tabler-edit"
                      />
                    </VBtn>

                    <VBtn
                      icon
                      size="x-small"
                      color="default"
                      variant="text"
                      :disabled="isDeleteEntityId !== 0"
                      @click="deleteEntity(row.id)"
                    >
                      <VIcon
                        v-if="isDeleteEntityId !== row.id"
                        size="20"
                        icon="tabler-trash"
                      />
                      <VProgressCircular
                        v-else
                        rounded
                        indeterminate
                        color="white"
                        :width="2"
                        size="x-small"
                      />
                    </VBtn>
                  </td>
                </tr>
              </tbody>
              <TableRowsNotFound
                v-if="!rows.length"
                :colspan="7"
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
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="`${'Удалить объявление'}?`"
      @confirm="deleteConfirm"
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
</style>

<route lang="yaml">
meta:
  action: MarginParserForm
  subject: MarginParser
</route>
