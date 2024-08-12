<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import SortField from '@/views/components/table/SortField.vue'
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import TablePreloader from '@/views/components/table/TablePreloader.vue'
import { getPaginationData, getTableParams, saveTableParams } from '@/shared/table/service'
import TableRowsNotFound from '@/views/components/table/TableRowsNotFound.vue'
import { TABLE_MODULE, filterBooleanItems } from '@/shared/table/consts'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import TableAvatar from '@/views/components/table/TableAvatar.vue'

const moduleName = TABLE_MODULE.SYSTEM_REVIEW

const isPreloader = ref(true)
const isDeleteEntityId = ref(0)
const isEditEntityId = ref(0)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])
const selectedId = ref(0)

const isConfirmDeleteDialogOpen = ref(false)
const isConfirmEditDialogOpen = ref(false)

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

  const { requestStatus, data } = <RequestResult> await sendGet('/control/media/review/get-list', tableParams)

  console.log(requestStatus, data)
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

const editEntity = (id: number) => {
  selectedId.value = id
  isConfirmEditDialogOpen.value = true
}

const editConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0
    return
  }

  isEditEntityId.value = selectedId.value

  const { requestStatus } = <RequestResult> await sendPost('/control/media/review/edit', {
    id: selectedId.value,
  })

  if (requestStatus) {
    //const index = rows.value.findIndex((item: any) => item.id === selectedId.value)
    fetchRows()
    // if (index !== -1) {
    //   rows.value.splice(index, 1)
    //   totalRows.value -= 1
    // }
  }

  isEditEntityId.value = 0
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

  isDeleteEntityId.value = selectedId.value

  const { requestStatus } = <RequestResult> await sendPost('/control/media/review/delete', {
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

const onSearch = debounce(e => {
  tableParams.search = e.target.value
}, 500)

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Отзывы о DEMETRA">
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
          </VCardText>

          <VDivider />

          <div class="position-relative">
            <VTable>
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
                    Автор
                  </th>
                  <th
                    scope="col"
                  >
                    <SortField
                      label="Оценка"
                      field="rating"
                      :sort-by="tableParams.sort.sortBy"
                      :desc="tableParams.sort.isSortDesc"
                      @sorted="sorted"
                    />
                  </th>
                  <th
                    scope="col"
                  >
                    Комментарий
                  </th>
                  <th
                    scope="col"
                    class="text-no-wrap"
                  >
                    <SortField
                      label="Создан"
                      field="created"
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
                  <td class="text-no-wrap">
                    <div
                      class="d-flex align-center text-sm"
                    >
                      <TableAvatar :img="row.user.avatar" />
                      <div>
                        <div>{{ row.user.name }}</div>
                        <div class="text-caption text-disabled">
                          {{ row.partner.company }}
                        </div>
                        <div class="text-caption text-disabled">
                          {{ row.email }}
                        </div>
                        <div class="text-caption text-disabled">
                          +7 {{ row.user.phone }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <VRating
                      v-model="row.rating"
                      readonly
                      size="x-small"
                      :color="row.rating >= 4 ? 'success' : 'error'"
                    />
                  </td>
                  <td class="text-sm">
                    <span v-if="row.comment">{{ row.comment }}</span>
                    <span
                      v-else
                      class="text-disabled"
                    >Без комментария</span>
                  </td>
                  <td class="text-sm">
                    <DateFormat :date="row.created" />
                  </td>
                  <td>
                    <StatusBoolean
                      :status="row.isPublished"
                    />
                  </td>
                  <td
                    class="text-center text-no-wrap"
                    style="width: 5rem;"
                  >
                    <VBtn
                      icon
                      size="x-small"
                      color="default"
                      variant="text"
                    >
                      <VIcon
                        size="20"
                        icon="tabler-edit"
                        @click="editEntity(row.id)"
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
      v-model:isDialogVisible="isConfirmEditDialogOpen"
      confirmation-msg="Выложить отзыв?"
      @confirm="editConfirm"
    />
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      confirmation-msg="Удалить отзыв?"
      @confirm="deleteConfirm"
    />
  </section>
</template>

<route lang="yaml">
meta:
  action: SystemReviewRead
  subject: SystemReview
</route>
