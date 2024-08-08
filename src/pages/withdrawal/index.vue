<script setup lang="ts">
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import SortField from '@/views/components/table/SortField.vue'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import { getPaginationData, getTableParams, saveTableParams } from '@/shared/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import formatUtils from '@/shared/format.utils'
import { getUserData } from '@/app/router/utils'
import { TABLE_MODULE } from '@/shared/table/consts'
import { table } from 'console'

const { formatNumber } = formatUtils()

const moduleName = TABLE_MODULE.WITHDRAWAL

const userData = getUserData()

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

  const { requestStatus, data } = <RequestResult> await sendGet('general/user/withdrawal/get-list-with-permission', {...tableParams, userData})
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

  const { requestStatus } = <RequestResult> await sendPost('withdrawal/delete', {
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

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}

const resolveType = (type: string) => {
  if (type === 'kaspi')
    return 'Перевод на KASPI'
  if (type === 'card-bank')
    return 'Перевод на банковскую карту'

  return 'Наличными'
}

const resolveStatus = (status: string) => {
  if (status === 'PROCESSED')
    return { text: 'Обработана', color: 'success' }
  if (status === 'REJECTED')
    return { text: 'Отклонена', color: 'error' }

  return { text: 'В обработке', color: 'info' }
}

const filterStatusItems = [
  {
    label: 'В обработке',
    value: 'PROCESSING',
  },
  {
    label: 'Обработана',
    value: 'PROCESSED',
  },
  {
    label: 'Отклонена',
    value: 'REJECTED',
  },
]
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Заявки на вывод">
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
              <VSelect
                v-model="tableParams.filter.status"
                density="compact"
                label="Фильтр по статусу"
                clearable
                item-title="label"
                item-value="value"
                clear-icon="tabler-x"
                single-line
                :items="filterStatusItems"
              />
            </VResponsive>
            <VSpacer />
            <VBtn
              v-if="userData.role === 'PARTNER' || userData.role === 'EMPLOYEE' || userData.role === 'MANAGER'"
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'withdrawal-add' }"
            >
              Создать заявку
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
                      :label="$t('ID')"
                      field="id"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Пользователь
                  </th>
                  <th
                    scope="col"
                  >
                    Сумма
                  </th>
                  <th
                    scope="col"
                  >
                    Способ
                  </th>
                  <th
                    scope="col"
                  >
                    Реквизиты
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Дата"
                      field="created"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Дата изменения
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      :label="$t('Статус')"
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
                    <div class="font-weight-semibold">
                      {{ row.user.name }}
                    </div>
                    <div class="text-secondary mt-1">
                      +7 {{ row.user.phone }}
                    </div>
                  </td>
                  <td>
                    {{ formatNumber(row.sum) }} ₸
                  </td>
                  <td>
                    <span
                      :class="`text-${row.type}`"
                      class="text-sm"
                    >{{ resolveType(row.type) }}</span>
                  </td>
                  <td class="text-sm">
                    <div v-if="row.type !== 'cash'">
                      {{ row.requisites }}
                    </div>
                    <div v-else>
                      <span class="font-weight-semibold">Адрес получения:</span>
                      <div class="mt-1">
                        Желтоксана 19A<br>
                        Пн-Пт с 10:00 до 19:00
                      </div>
                    </div>
                  </td>
                  <td>
                    <DateFormat :date="row.created" />
                  </td>
                  <td>
                    <DateFormat :date="row.updated" />
                  </td>
                  <td>
                    <VChip :color="resolveStatus(row.status).color">
                      {{ resolveStatus(row.status).text }}
                    </VChip>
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
                      :disabled="isDeleteEntityId !== 0 || row.status === 'PROCESSED'"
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
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="`Удалить заявку?`"
      @confirm="deleteConfirm"
    />
  </section>
</template>

<route lang="yaml">
meta:
  notRequirePermission: true
</route>
