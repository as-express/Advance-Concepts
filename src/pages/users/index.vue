<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import SortField from '@/views/components/table/SortField.vue'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import { getPaginationData, getTableParams, saveTableParams } from '@/shared/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import { TABLE_MODULE, filterBooleanItems } from '@/shared/table/consts'
import formatUtils from '@/shared/format.utils'
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import { getUserData } from '@/app/router/utils'

const { formatNumber, formatDate } = formatUtils()

const moduleName = TABLE_MODULE.USER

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

  const { requestStatus, data } = <RequestResult> await sendGet('user/get-list', tableParams)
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

  const { requestStatus } = <RequestResult> await sendPost('user/delete', {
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

const userData = getUserData()

const resolveRole = (role: string) => {
  if (role === 'SUPERADMIN')
    return 'Суперадмин'
  if (role === 'ADMIN')
    return 'Администратор'
  if (role === 'MANAGER')
    return 'Менеджер'
  if (role === 'PARTNER')
    return 'Партнер'

  return 'Сотрудник'
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Сотрудники">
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
                :items="filterBooleanItems"
              />
            </VResponsive>
            <VSpacer />
            <VBtn
              v-if="$can('EmployeeForm', 'Employee')"
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'users-form-id', params: { id: 'new' } }"
            >
              Добавить
            </VBtn>
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <VTable class="text-no-wrap">
              <thead>
                <tr>
                  <th scope="col">
                    <!-- <SortField
                      :label="'ID'"
                      field="id"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    /> -->
                    ID
                  </th>
                  <th scope="col">
                    Имя
                  </th>
                  <th
                    v-if="userData.role === 'SUPERADMIN' || userData.role === 'ADMIN'"
                    scope="col"
                  >
                    Роль
                  </th>
                  <th
                    scope="col"
                  >
                    Должность
                  </th>
                  <!-- <th scope="col">
                    <SortField
                      label="Баланс"
                      field="balance"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>  -->
                  <th
                    v-if="userData.role === 'SUPERADMIN' || userData.role === 'ADMIN'"
                    scope="col"
                  >
                    <SortField
                      label="Процент с рефералов"
                      field="referalPercent"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Регистрация
                    <!-- <SortField
                      label="Регистрация"
                      field="created"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    /> -->
                  </th>
                  <th scope="col">
                    Статус
                  </th>
                  <th scope="col">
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
                    <div
                      class="d-flex align-center"
                    >
                      <TableAvatar :img="row.avatar" />
                      <div>
                        <div class="font-weight-bold">
                          {{ row.name }}
                        </div>
                        <div class="text-caption text-disabled">
                          {{ row.email }}
                        </div>
                        <div class="text-caption text-disabled">
                          +7 {{ row.phone }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td v-if="userData.role === 'SUPERADMIN' || userData.role === 'ADMIN'">
                    {{ resolveRole(row.role) }}
                  </td>
                  <td>{{ row.position }}</td>
                  <!-- <td>{{ formatNumber(row.balance) }} ₸</td> -->
                  <td v-if="userData.role === 'SUPERADMIN' || userData.role === 'ADMIN'">
                    {{ row.referalPercent }}%
                  </td>
                  <td>
                    {{ formatDate(row.created) }}
                  </td>
                  <td>
                    <StatusBoolean
                      disabled-text="Уволен"
                      disabled-color="error"
                      :status="row.status"
                    />
                  </td>
                  <td
                    class="text-center"
                    style="width: 5rem;"
                  >
                    <VBtn
                      v-if="1 === 2"
                      icon
                      size="x-small"
                      color="default"
                      variant="text"
                    >
                      <VIcon
                        size="20"
                        icon="tabler-key"
                      />
                    </VBtn>
                    <VBtn
                      icon
                      size="x-small"
                      color="default"
                      variant="text"
                      :to="{ name: 'users-form-id', params: { id: row.id } }"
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
      :confirmation-msg="`${'Удалить сотрудника'}?`"
      @confirm="deleteConfirm"
    />
  </section>
</template>

<route lang="yaml">
meta:
  action: EmployeeForm
  subject: Employee
</route>
