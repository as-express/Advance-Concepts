<script setup lang="ts">
import { ref } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'
import { TABLE_MODULE } from '@/shared/table/consts'
import {
  getPaginationData,
  getTableParams,
  saveTableParams,
} from '@/shared/table/service'

const phones = ref([])
const isPreloader = ref(false)
const totalPages = ref(1)
const totalRows = ref(0)

const tableParams = reactive(
  getTableParams(TABLE_MODULE.KASPI_REVIEW_PHONES, {}),
)

const { sendGet } = senderRequest()

const getPhones = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('control/shop/get-kaspi-reviews-phones-list', tableParams)
  )

  if (requestStatus) {
    const { list, total, pages } = data

    phones.value = list
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
  }

  isPreloader.value = false
}

watchEffect(() => {
  if (tableParams.pagination.currentPage > totalPages.value)
    tableParams.pagination.currentPage = totalPages.value
})

watchEffect(getPhones)

const paginationData = computed(() => {
  return getPaginationData(
    phones.value.length,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    totalRows.value,
  )
})

getPhones()
</script>

<template>
  <VCard class="px-3 py-5">
    <VCardTitle>Номера KASPI отзывника</VCardTitle>
    <div v-if="isPreloader" class="text-center pa-10">
      <VProgressCircular indeterminate color="primary" />
    </div>
    <VCol v-else cols="12" md="12">
      <VTable>
        <thead>
          <tr>
            <th class="text-left">Телефон</th>
            <th class="text-left">Статус</th>
            <th class="text-left">Последняя отправка</th>
            <th class="text-left">merchantId</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in phones" :key="item.phone">
            <td>{{ item.phone }}</td>
            <td
              :class="item.status === 'active' ? 'text-success' : 'text-error'"
            >
              {{ item.status === 'active' ? 'Авторизован' : 'Не авторизован' }}
            </td>
            <td>
              <BaseFormatDate
                v-if="item.lastSentDate"
                class="font-weight-medium"
                :date="item.lastSentDate"
              />
              <span v-else class="text-info">Нет</span>
            </td>
            <td>{{ item.shopId ? item.uniqueId : 'DEMETRA' }}</td>
          </tr>
        </tbody>
      </VTable>
    </VCol>
    <VCol cols="12">
      <div class="d-flex align-center justify-space-between px-5">
        <span class="text-sm text-disabled">
          {{ paginationData }}
        </span>

        <VPagination
          v-model="tableParams.pagination.currentPage"
          size="small"
          :total-visible="5"
          :length="totalPages"
        />
      </div>
    </VCol>
  </VCard>
</template>
