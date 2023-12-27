<script setup lang="ts">
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import { transactionTypes } from '@/views/control/finance/consts'
import PriceOrEmpty from '@/views/components/resolvers/PriceOrEmpty.vue'
import SortField from '@/views/components/table/SortField.vue'

const isFormDrawerVisible = ref(false)
const isConfirmDeleteDialogOpen = ref(false)

const moduleName = 'partnerList'

const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const {
  sendGet,
  sendPost,
} = senderRequest()

const savedTableParams = localStorage.getItem(`${moduleName}TableParams`)

const initTableParams = {
  search: null,
  filter: {
    type: null,
  },
  pagination: {
    perPage: 10,
    currentPage: 1,
  },
  sort: {
    sortBy: 'id',
    isSortDesc: true,
  },
}

const tableParams = reactive(savedTableParams ? JSON.parse(savedTableParams) : initTableParams)

const isBusy = ref(true)

const fetchRows = async () => {
  isBusy.value = true

  const res = <RequestResult> await sendGet('partner/get-list', tableParams)
  if (res.requestStatus) {
    const { list, total, pages } = res.data

    rows.value = list
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
  }
  isBusy.value = false
}

fetchRows()

watchEffect(() => {
  // if (tableParams.pagination.currentPage > totalPages.value)
  //   tableParams.pagination.currentPage = totalPages.value
})

const paginationData = computed(() => {
  const firstIndex = rows.value.length ? ((tableParams.pagination.currentPage - 1) * tableParams.pagination.perPage) + 1 : 0
  const lastIndex = rows.value.length + ((tableParams.pagination.currentPage - 1) * tableParams.pagination.perPage)

  return `${firstIndex} по ${lastIndex} из ${totalRows.value} шт.`
})

watch(tableParams, () => {
  localStorage.setItem(`${moduleName}TableParams`, JSON.stringify(tableParams))
  fetchRows()
})

const selectedId = ref(0)

const getFormEntity = async (id: number) => {
  selectedId.value = id
  isFormDrawerVisible.value = true
}

const deleteEntity = (id: number) => {
  selectedId.value = id
  isConfirmDeleteDialogOpen.value = true
}

const deleteConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  const res = <RequestResult> await sendPost('transaction-article/delete', {
    id: selectedId.value,
  })

  if (res.requestStatus)
    fetchRows()
}

const resolveType = (type: string) => {
  if (type === 'expense')
    return { text: 'Расход', color: 'error', icon: 'tabler-minus' }

  return { text: 'Приход', color: 'success', icon: 'tabler-plus' }
}

const formEntity = async (data: any) => {
  const res = <RequestResult> await sendPost('transaction-article/form', data)
  if (res.requestStatus)
    fetchRows()
}

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard :title="'Партнеры'">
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
                v-model="tableParams.search"
                prepend-inner-icon="tabler-search"
                :placeholder="'Поиск'"
                clearable
              />
            </VResponsive>
            <VResponsive
              max-width="350"
              min-width="250"
            >
              <VSelect
                v-model="tableParams.filter.type"
                :label="'Фильтр по типу'"
                clearable
                clear-icon="tabler-x"
                single-line
                item-title="name"
                item-value="value"
                :items="transactionTypes"
              />
            </VResponsive>
            <VSpacer />
            <VBtn
              prepend-icon="tabler-plus"
              @click="getFormEntity(0)"
            >
              Добавить
            </VBtn>
          </VCardText>

          <VDivider />

          <VTable class="text-no-wrap">
            <!-- 👉 table head -->
            <thead>
              <tr>
                <th scope="col">
                  <SortField
                    :label="'ID'"
                    field="id"
                    :sort-by="tableParams.sort.sortBy"
                    :desc="tableParams.sort.isSortDesc"
                    @sorted="sorted"
                  />
                </th>
                <th scope="col">
                  Компания
                </th>
                <th scope="col">
                  Управляющий
                </th>
                <th scope="col">
                  Тариф / Баланс
                </th>
                <th
                  scope="col"
                >
                  Комментарий
                </th>
                <th
                  scope="col"
                >
                  Создан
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
                style="height: 3.75rem;"
              >
                <td>
                  {{ row.id }}
                </td>
                <td>
                  {{ row.company }}
                </td>
                <td>
                  <VAvatar
                    size="30"
                    class="me-3"
                  >
                    <VImg src="https://prium.github.io/phoenix/v1.10.0/assets/img/icons/logo.png" />
                  </VAvatar>
                  <span :class="`text-${resolveType(row.type).color}`">{{ resolveType(row.type).text }}</span>
                </td>
                <td>
                  <span class="font-weight-semibold">{{ row.name }}</span>
                </td>
                <td />
                <td />
                <td
                  class="text-center"
                  style="width: 5rem;"
                >
                  <VBtn
                    icon
                    size="x-small"
                    color="default"
                    variant="text"
                    @click="getFormEntity(row.id)"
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
                    @click="deleteEntity(row.id)"
                  >
                    <VIcon
                      size="20"
                      icon="tabler-trash"
                    />
                  </VBtn>
                </td>
              </tr>
            </tbody>

            <!-- 👉 table footer  -->
            <tfoot v-show="!rows.length">
              <tr>
                <td
                  colspan="7"
                  class="text-center"
                >
                  Статьи не найдены
                </td>
              </tr>
            </tfoot>
          </VTable>

          <VDivider />

          <VCardText class="d-flex align-center flex-wrap justify-space-between gap-4 py-3 px-5">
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
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="`Удалить партнера?`"
      @confirm="deleteConfirm"
    />
  </section>
</template>

<style lang="scss">
.app-user-search-filter {
  inline-size: 31.6rem;
}

.text-capitalize {
  text-transform: capitalize;
}

.user-list-name:not(:hover) {
  color: rgba(var(--v-theme-on-background), var(--v-high-emphasis-opacity));
}
</style>
