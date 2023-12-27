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
import ProxyConfig from '@/views/control/proxy/ProxyConfig.vue'
import ProxyStats from '@/views/control/proxy/ProxyStats.vue'
import { TABLE_MODULE } from '@/plugins/table/consts'

const moduleName = TABLE_MODULE.PROXY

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

  const { requestStatus, data } = <RequestResult> await sendGet('control/mediator/get-list', tableParams)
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

  const { requestStatus } = <RequestResult> await sendPost('control/mediator/delete', {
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
  if (type === 'PREMIUM')
    return 'success'

  if (type === 'SHARED')
    return 'error'

  if (type === 'MOBILE')
    return 'info'

  if (type === 'MOBILE_OWNER')
    return 'info'

  return 'warning'
}

const resolveTarget = (target: string) => {
  if (target === 'BOT')
    return { text: 'БОТ', icon: 'tabler-robot' }

  return { text: 'Кабинет', icon: 'tabler-user' }
}

const platforms = ['Kaspi']

const getBlockedPlatforms = (row: any) => {
  const blockedPlatforms = <any>[]

  platforms.forEach(platform => {
    if (row[`blocked${platform}`])
      blockedPlatforms.push(platform)
  })

  return blockedPlatforms
}

const resolveProxyError = (errorCode: string) => {
  if (errorCode === 'ERR_REQUEST_PROXY_INCORRECT_LOGIN')
    return 'Неверный логин и пароль'

  if (errorCode === 'ERR_REQUEST_PROXY_INCORRECT')
    return 'Некорректный прокси'

  if (errorCode === 'ERR_REQUEST_PROXY_NOT_FOUND')
    return 'Прокси сервер не найден'

  if (errorCode === 'ECONNREFUSED')
    return 'Нет соединения'

  if (errorCode === 'ERR_REQUEST_TIMEOUT')
    return 'Таймаут соединения'

  return errorCode
}
</script>

<template>
  <section>
    <VRow>
      <VCol
        cols="12"
        md="12"
      >
        <ProxyStats />
      </VCol>
      <VCol
        cols="12"
        md="12"
      >
        <VCard title="Прокси сервера">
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
            <VBtn
              prepend-icon="tabler-file-plus"
              variant="outlined"
              color="warning"
              :to="{ name: 'control-proxy-import' }"
            >
              Импорт
            </VBtn>
            <VBtn
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'control-proxy-form-id', params: { id: 'new' } }"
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
                    <SortField
                      label="Подсеть"
                      field="subnetId"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Тип
                  </th>
                  <th
                    scope="col"
                  >
                    Сервис / Страна
                  </th>
                  <th
                    scope="col"
                  >
                    Цель
                  </th>
                  <th
                    scope="col"
                  >
                    Блокировки
                  </th>
                  <th
                    scope="col"
                  >
                    Состояние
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
                    <div>
                      Пока нет необходимости
                    </div>
                  </td>
                  <td>
                    <span
                      :class="`text-${resolveType(row.type)}`"
                      class="text-sm"
                    >{{ row.type }}</span>
                  </td>
                  <td>
                    <div> - {{ row.source.name }}</div>
                    <div> - {{ row.country.name }}</div>
                  </td>
                  <td>
                    <div class="d-flex align-center gap-2">
                      <VIcon :icon="resolveTarget(row.target).icon" />
                      {{ resolveTarget(row.target).text }}
                    </div>
                  </td>
                  <td>
                    <div v-if="getBlockedPlatforms(row)?.length">
                      <div
                        v-for="(platform, key) in getBlockedPlatforms(row)"
                        :key="key"
                        class="text-error"
                      >
                        {{ platform }}
                      </div>
                    </div>
                    <span
                      v-else
                      class="text-disabled"
                    >Отсутствуют</span>
                  </td>
                  <td>
                    <div
                      v-if="!row.error"
                      class="d-flex align-center gap-2"
                    >
                      <VIcon
                        icon="tabler-check"
                        class="text-success"
                      />Работает
                    </div>
                    <div
                      v-else
                      class="text-error"
                    >
                      {{ resolveProxyError(row.error) }}
                    </div>
                  </td>
                  <td>
                    <StatusBoolean
                      enabled-text="Включен"
                      disabled-text="Отключен"
                      disabled-color="secondary"
                      :status="row.isActive"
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
                      :to="{ name: 'control-proxy-form-id', params: { id: row.id } }"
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
      confirmation-msg="Удалить прокси?"
      @confirm="deleteConfirm"
    />
  </section>
</template>

<route lang="yaml">
meta:
  action: ProxyForm
  subject: Proxy
</route>
