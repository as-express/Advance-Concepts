<script setup lang="ts">
import { subtle } from 'crypto'
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import SortField from '@/views/components/table/SortField.vue'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import {
  getPaginationData,
  getTableParams,
  saveTableParams,
} from '@/plugins/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const moduleName = 'promoList'

const isPreloader = ref(true)
const isDeleteEntityId = ref(0)
const isFinishEntityId = ref(0)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])
const selectedId = ref(0)

const isConfirmFinishDialogOpen = ref(false)
const isConfirmDeleteDialogOpen = ref(false)

const { sendGet, sendPost } = senderRequest()

const filters = {
  status: null,
}

const tableParams = reactive(getTableParams(moduleName, filters))

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('marketplace-promo/get-list', tableParams)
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

const deleteEntity = (id: number) => {
  selectedId.value = id
  isConfirmDeleteDialogOpen.value = true
}

const finishEntity = (id: number) => {
  selectedId.value = id
  isConfirmFinishDialogOpen.value = true
}

const deleteConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  isDeleteEntityId.value = selectedId.value

  const { requestStatus } = <RequestResult>(
    await sendPost('marketplace-promo/delete', {
      id: selectedId.value,
    })
  )

  if (requestStatus) {
    const index = rows.value.findIndex(
      (item: any) => item.id === selectedId.value,
    )

    if (index !== -1) {
      rows.value.splice(index, 1)
      totalRows.value -= 1
    }
  }

  isDeleteEntityId.value = 0
}

const finishConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  isFinishEntityId.value = selectedId.value

  const { requestStatus } = <RequestResult>(
    await sendPost('marketplace-promo/finish', {
      id: selectedId.value,
    })
  )

  if (requestStatus) {
    const index = rows.value.findIndex(
      (item: any) => item.id === selectedId.value,
    )

    rows.value[index].status = 'FINISH'
  }

  isFinishEntityId.value = 0
}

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

const resolveMarketplace = (marketplace: string) => {
  if (marketplace === 'jm') return 'JMART'

  return 'KASPI'
}

const resolveType = (type: string) => {
  if (type === 'installment')
    return {
      text: 'Рассрочка',
      color: 'text-warning',
    }

  return {
    text: 'Бонусы',
    color: 'text-success',
  }
}

const resolveSubType = (type: string, subType: number) => {
  let text = '0-0-'
  if (type === 'installment') text += subType
  else text = `${subType}%`

  return text
}

const resolveStatus = (status: string) => {
  if (status === 'NOT_STARTED') return { text: 'Не началась', color: 'info' }
  if (status === 'FINISH') return { text: 'Завершена', color: 'disabled' }

  return { text: 'Активна', color: 'success' }
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Акции маркетплейсов">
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
            <VSpacer />
            <VBtn
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{
                name: 'control-marketplace-promo-form-id',
                params: { id: 'new' },
              }"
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
                    <SortField
                      :label="$t('ID')"
                      field="id"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th scope="col">Название</th>
                  <th scope="col">Маркетплейс</th>
                  <th scope="col">Тип</th>
                  <th scope="col">Дата проведения</th>
                  <th scope="col">
                    <SortField
                      label="Создана"
                      field="created"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th scope="col" style="width: 10%">Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in rows" :key="row.id">
                  <td>
                    <span class="font-weight-semibold">{{ row.id }}</span>
                  </td>
                  <td class="text-sm">
                    <RouterLink
                      variant="text"
                      class="text-link"
                      :to="{
                        name: 'control-marketplace-promo-form-id',
                        params: { id: row.id },
                      }"
                    >
                      {{ row.name }}
                    </RouterLink>
                  </td>
                  <td>{{ resolveMarketplace(row.integrationTypeId) }}</td>
                  <td>
                    <div :class="resolveType(row.type).color">
                      {{ resolveType(row.type).text }}
                      {{ resolveSubType(row.type, row.subType) }}
                    </div>
                  </td>
                  <td>
                    <div>
                      <DateFormat :date="row.start" />
                      <DateFormat :date="row.end" />
                    </div>
                  </td>
                  <td>
                    <DateFormat :date="row.created" />
                  </td>
                  <td>
                    <VChip :color="resolveStatus(row.status).color">{{
                      resolveStatus(row.status).text
                    }}</VChip>
                  </td>
                  <td class="text-center" style="width: 5rem">
                    <VBtn
                      icon
                      size="x-small"
                      color="default"
                      variant="text"
                      :to="{
                        name: 'control-marketplace-promo-form-id',
                        params: { id: row.id },
                      }"
                    >
                      <VIcon size="20" icon="tabler-edit" />
                    </VBtn>
                    <VBtn
                      icon
                      size="x-small"
                      color="default"
                      variant="text"
                      :disabled="row.status === 'FINISH'"
                      @click="finishEntity(row.id)"
                    >
                      <VIcon size="20" icon="tabler-power" />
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
              <TableRowsNotFound v-if="!rows.length" :colspan="7" />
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
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      confirmation-msg="Удалить акцию?"
      @confirm="deleteConfirm"
    />
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmFinishDialogOpen"
      confirmation-msg="Завершить акцию?"
      @confirm="finishConfirm"
    />
  </section>
</template>

<route lang="yaml">
meta:
  action: MarketplacePromoForm
  subject: Marketplace
</route>
