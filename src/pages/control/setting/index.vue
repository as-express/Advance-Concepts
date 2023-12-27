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

const moduleName = TABLE_MODULE.SETTING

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

  const { requestStatus, data } = <RequestResult> await sendGet('setting/get-list', tableParams)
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

const resolveFormat = (type: string) => {
  if (type === 'integer')
    return { text: 'Число', color: 'success' }

  return { text: 'Строка', color: 'info' }
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard :title="$t('Настройки')">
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
                :placeholder="$t('Поиск')"
                clearable
                @input="onSearch"
              />
            </VResponsive>
            <VSpacer />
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
                      label="Переменная"
                      field="id"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Группа"
                      field="groupId"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Формат
                  </th>
                  <th
                    scope="col"
                  >
                    Название
                  </th>
                  <th
                    scope="col"
                  >
                    Значение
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
                    {{ row.groupName }}
                  </td>
                  <td>
                    <span :class="`text-${resolveFormat(row.foramt).color}`">{{ resolveFormat(row.format).text }}</span>
                  </td>
                  <td class="font-weight-semibold">
                    {{ row.name }}
                  </td>
                  <td class="text-sm">
                    <InputEditable
                      v-model:value="row.value"
                      :format="row.format === 'string' ? 'string' : 'number'"
                      :field="row.format === 'string' ? 'value' : 'valueInt'"
                      :payload="{ id: row.id }"
                      api="setting/update"
                    />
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
  action: SettingForm
  subject: Setting
</route>
