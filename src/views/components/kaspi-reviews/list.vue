<script setup lang="ts">
import { computed, reactive, ref, watchEffect } from 'vue'
import {
  getPaginationData,
  getTableParams,
  saveTableParams,
} from '@/shared/table/service'
import { TABLE_MODULE } from '@/shared/table/consts'
import senderRequest, { RequestResult } from '@/shared/request'
import KaspiReviewCard from '@/views/components/kaspi-reviews/card.vue'
import {
  IKaspiReviewOrder,
  MessageStatus,
} from '@/shared/kaspi-reviews/interfaces'

const { sendGet } = senderRequest()

const props = defineProps<{
  shopId: number
  messageStatus: MessageStatus
}>()

const moduleName = TABLE_MODULE.KASPI_REVIEW

const tableParams = reactive(getTableParams(moduleName))

const isPreloader = ref(false)
const isLoadedSuccess = ref(true)

const rows = ref<IKaspiReviewOrder[]>()
const rowsCount = computed<number>(() => rows.value?.length || 0)
const totalRows = ref(0)
const totalPages = ref(1)

const fetch = async () => {
  isPreloader.value = true

  saveTableParams(TABLE_MODULE.KASPI_REVIEW, tableParams)

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list-kaspi-reviews', {
      ...tableParams,
      shopId: props.shopId,
    })
  )

  if (requestStatus) {
    const { list, pages, total } = data

    rows.value = list
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
    isLoadedSuccess.value = true
  }

  isPreloader.value = false
}

watchEffect(() => fetch())

watchEffect(() => {
  if (tableParams.pagination.currentPage > totalPages.value)
    tableParams.pagination.currentPage = totalPages.value
})

const paginationData = computed(() => {
  return getPaginationData(
    rows.value?.length || 0,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    rowsCount.value,
  )
})
</script>

<template>
  <VCard>
    <div class="d-flex flex-column">
      <VCardText class="d-flex flex-wrap px-4">
        <div class="d-flex align-center gap-4">
          <div class="ml-2 d-none d-lg-block" style="width: 80px">
            <VSelect
              variant="outlined"
              density="compact"
              :items="[10, 20, 30, 50, 100]"
              :value="tableParams.pagination.perPage"
              @update:model-value="
                tableParams.pagination.perPage = parseInt($event, 10)
              "
            />
          </div>
        </div>
      </VCardText>
      <VDivider />
      <VProgressCircular v-if="isPreloader" />
      <div v-else-if="!rows?.length" class="pa-8 text-center text-secondary">
        Сообщение не найдены
      </div>
      <div v-else class="py-4 w-100">
        <div v-for="(order, index) in rows" :key="order.id">
          <VDivider v-if="index !== 0" class="mt-6 mb-6" />
          <KaspiReviewCard :message="order" />
        </div>
      </div>
    </div>
    <VDivider />
    <div
      v-if="!isPreloader && isLoadedSuccess && rows?.length"
      class="d-flex align-center justify-space-between mt-4 gap-4 px-4 pb-4"
    >
      <span class="text-sm text-disabled d-none d-lg-block">
        {{ paginationData }}
      </span>
      <VPagination
        v-model="tableParams.pagination.currentPage"
        size="x-small"
        :total-visible="5"
        :length="totalPages"
      />
    </div>
  </VCard>
</template>

<style scoped>
.review-low-rating {
  border-left: 4px solid red;
}
</style>
