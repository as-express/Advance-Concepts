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
import InputEditable from '@/views/components/editable/InputEditable.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'

const moduleName = TABLE_MODULE.MOD

const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const isConfirmDeleteDialogOpen = ref(false)

const {
  sendGet,
} = senderRequest()

const filters = {
  status: null,
  type: null,
}

const tableParams = reactive(getTableParams(moduleName, filters))

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('control/mod/get-list', tableParams)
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

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}

const resolveType = (type: string) => {
  if (type === 'CONTROL')
    return { text: 'Административный', color: 'warning' }

  if (type === 'COMMON')
    return { text: 'Общий', color: 'info' }

  return { text: 'Обычный', color: 'success' }
}

const filterTypeItems = [
  {
    label: 'Административный',
    value: 'CONTROL',
  },
  {
    label: 'Обычный',
    value: 'DEFAULT',
  },
  {
    label: 'Общий',
    value: 'COMMON',
  },
]
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Модули">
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
              max-width="300"
            >
              <VSelect
                v-model="tableParams.filter.type"
                density="compact"
                label="Фильтр по типу"
                clearable
                item-title="label"
                item-value="value"
                clear-icon="tabler-x"
                single-line
                :items="filterTypeItems"
              />
            </VResponsive>
            <VResponsive
              min-width="250"
              max-width="300"
            >
              <VSelect
                v-model="tableParams.filter.isEnabled"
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
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <VTable class="text-no-wrap">
              <thead>
                <tr>
                  <th
                    scope="col"
                    style="width:5%;"
                  >
                    ID
                  </th>
                  <th
                    scope="col"
                  >
                    Название
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Тип"
                      field="type"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                    style="width:10%;"
                  >
                    <SortField
                      label="Порядок"
                      field="weight"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Статус"
                      field="isEnabled"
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
                    {{ row.id }}
                  </td>
                  <td>
                    <span class="font-weight-semibold">{{ row.name }}</span>
                  </td>
                  <td>
                    <div
                      class="d-flex align-center"
                      :class="`text-${resolveType(row.type).color}`"
                    >
                      {{ resolveType(row.type).text }}
                    </div>
                  </td>
                  <td>
                    <InputEditable
                      v-model:value.number="row.weight"
                      field="weight"
                      api="mod/update-field"
                      format="number"
                      :payload="{ id: row.id }"
                    />
                  </td>
                  <td>
                    <SwitchEditable
                      v-model:value="row.isEnabled"
                      type="switch"
                      field="isEnabled"
                      api="mod/update-field"
                      :payload="{ id: row.id }"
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
                      :to="{ name: 'control-account-mods-form-id', params: { id: row.id } }"
                    >
                      <VIcon
                        size="20"
                        icon="tabler-edit"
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
      confirmation-msg="Удалить объявление?"
      @confirm="deleteConfirm"
    />
  </section>
</template>

<route lang="yaml">
meta:
  action: ModForm
  subject: Mod
</route>
