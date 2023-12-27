<script setup lang="ts">
import type { UserProperties } from '@/@fake-db/types'
import senderRequest from '@/plugins/request'

const moduleName = 'dealList'

const searchQuery = ref('')
const selectedRole = ref()
const selectedPlan = ref()
const selectedStatus = ref()
const totalRows = ref(0)
const totalPage = ref(1)
const rows = ref<UserProperties[]>([])

const {
  sendGet,
} = senderRequest()

const savedTableParams = localStorage.getItem(`${moduleName}TableParams`)

const initTableParams = {
  search: null,
  filter: {
    status: null,
    priceType: null,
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

const dealsReport = ref(null)

const isBusy = ref(true)

const fetchRows = async () => {
  isBusy.value = true

  const res = <any> await sendGet('quote/get-list', tableParams)
  if (res.requestStatus) {
    const { list, total, pages, report } = res.data

    rows.value = list
    totalPage.value = pages
    totalRows.value = total
    dealsReport.value = report
  }
  isBusy.value = false
}

fetchRows()

watchEffect(() => {
  if (tableParams.pagination.currentPage > totalPage.value)
    tableParams.pagination.currentPage = totalPage.value
})

// 👉 search filters
const roles = [
  { title: 'Admin', value: 'admin' },
  { title: 'Author', value: 'author' },
  { title: 'Editor', value: 'editor' },
  { title: 'Maintainer', value: 'maintainer' },
  { title: 'Subscriber', value: 'subscriber' },
]

const plans = [
  { title: 'Basic', value: 'basic' },
  { title: 'Company', value: 'company' },
  { title: 'Enterprise', value: 'enterprise' },
  { title: 'Team', value: 'team' },
]

const resolveInitiator = (reason: string) => {
  if (reason === 'DEAL_REASON_EXPERT')
    return { text: 'Робот', color: 'info', icon: 'tabler-robot' }

  return { text: 'Пользователь', color: 'warning', icon: 'tabler-user' }
}

const resolveType = (type: string) => {
  if (type === 'sell')
    return { text: 'Продажа', color: 'error', icon: 'tabler-arrow-down' }

  return { text: 'Покупка', color: 'success', icon: 'tabler-arrow-up' }
}

const resolveStatus = (status: string) => {
  if (status === 'DEAL_ENTRY_IN')
    return { text: 'Открыта', icon: 'tabler-lock-open' }

  return { text: 'Закрыта', icon: 'tabler-lock' }
}

const resolveProfit = (profitType: string) => {
  if (profitType === 'plus')
    return 'success'

  return 'error'
}

const paginationData = computed(() => {
  const firstIndex = rows.value.length ? ((tableParams.pagination.currentPage - 1) * tableParams.pagination.perPage) + 1 : 0
  const lastIndex = rows.value.length + ((tableParams.pagination.currentPage - 1) * tableParams.pagination.perPage)

  return `${firstIndex} по ${lastIndex} из ${totalRows.value} шт.`
})

watch(tableParams, () => {
  localStorage.setItem(`${moduleName}TableParams`, JSON.stringify(tableParams))
  fetchRows()
})
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard :title="'Цитаты'">
          <VCardText class="d-flex flex-wrap gap-4">
            <div
              class="me-3"
              style="width: 80px;"
            >
              <VSelect
                v-model="tableParams.pagination.perPage"
                density="compact"
                variant="outlined"
                :items="[10, 20, 30, 50]"
              />
            </div>
            <div class="me-3">
              <!-- 👉 Create invoice -->
              <VBtn
                prepend-icon="tabler-plus"
                :to="{ name: 'apps-invoice-add' }"
              >
                Добавить
              </VBtn>
            </div>

            <VSpacer />

            <div class="d-flex align-center flex-wrap gap-4">
              <!-- 👉 Search  -->
              <div class="invoice-list-filter">
                <VTextField
                  v-model="searchQuery"
                  placeholder="Search Invoice"
                  density="compact"
                />
              </div>

              <!-- 👉 Select status -->
              <div class="invoice-list-filter">
                <VSelect
                  v-model="tableParams.filter.status"
                  label="Select Status"
                  clearable
                  clear-icon="tabler-x"
                  single-line
                  :items="['true', 'false']"
                />
              </div>
            </div>
          </VCardText>

          <VDivider />

          <VTable class="text-no-wrap">
            <!-- 👉 table head -->
            <thead>
              <tr>
                <th scope="col">
                  ID
                </th>
                <th scope="col">
                  Цитата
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
                style="height: 3.75rem;"
              >
                <td>
                  <RouterLink
                    :to="{ name: 'apps-user-view-id', params: { id: row.id } }"
                    class="font-weight-medium"
                  >
                    {{ row.id }}
                  </RouterLink>
                </td>
                <td>
                  <span>{{ row.text }}</span>
                </td>
                <td>
                  <VAvatar
                    :color="resolveInitiator(row.reason).color"
                    :icon="resolveInitiator(row.reason).icon"
                    variant="tonal"
                    size="30"
                    class="me-3"
                  />
                  <span>{{ resolveInitiator(row.reason).text }}</span>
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
                  >
                    <VIcon
                      size="22"
                      icon="tabler-edit"
                    />
                  </VBtn>

                  <VBtn
                    icon
                    size="x-small"
                    color="default"
                    variant="text"
                    :to="{ name: 'apps-invoice-add' }"
                  >
                    <VIcon
                      size="22"
                      icon="tabler-eye"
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
                  No data available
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
              :length="totalPage"
            />
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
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
