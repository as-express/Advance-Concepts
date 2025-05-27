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
  ShopOrderStatus,
} from '@/shared/kaspi-reviews/interfaces'

const { sendGet } = senderRequest()

const props = defineProps<{
  shopId: number
  messageStatus: MessageStatus
}>()

const moduleName = TABLE_MODULE.KASPI_REVIEW

const filters = {
  messageStatus: props.messageStatus,
  test: false,
}

const tableParams = reactive(getTableParams(moduleName, filters))
const orderStatus = ref(tableParams.filter.orderStatus || 'all')

const isPreloader = ref(false)
const isLoadedSuccess = ref(true)

const rows = ref<IKaspiReviewOrder[]>()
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
    rows?.value?.length!,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    totalRows.value || 0,
  )
})

const type = ref(tableParams.filter.messageStatus)

const currentTab = computed(() => {
  return !type.value || type.value === MessageStatus.SENT ? 0 : 1
})

const filterItems = [
  {
    name: 'С отзывами',
    value: 'withReviews',
  },
  // {
  //   name: 'Тестовые',
  //   value: 'test',
  // },
]
const clickFilter = (value: string) => {
  tableParams.filter[value] = !tableParams.filter[value]
}

const filterMessagesType = (typeVar: MessageStatus) => {
  type.value = typeVar
  tableParams.filter.messageStatus = typeVar
}
</script>

<template>
  <VCard>
    <VTabs v-model="currentTab">
      <VTab
        :color="!type || type === MessageStatus.SENT ? 'primary' : 'grey-lighten-1'"
        @click="filterMessagesType(MessageStatus.SENT)"
        class="flex-grow-1 text-subtitle-1 font-weight-semibold"
      >
        Отправленные
      </VTab>
      <VTab
        :color="type === MessageStatus.WAITING ? 'primary' : 'grey-lighten-1'"
        @click="filterMessagesType(MessageStatus.WAITING)"
        class="flex-grow-1 text-subtitle-1 font-weight-semibold"
      >
        В очереди
      </VTab>
    </VTabs>
    <div class="d-flex flex-column">
      <VCardText class="d-flex flex-wrap px-4">
        <div class="d-flex align-center gap-4">
          <div class="ml-2 d-flex gap-5" style="">
            <VSelect
              variant="outlined"
              density="compact"
              :items="[10, 20, 30, 50, 100]"
              :value="tableParams.pagination.perPage"
              v-model="tableParams.pagination.perPage"
            />
            <VSelect
              variant="outlined"
              density="compact"
              :items="[
                { value: 'all', title: 'Все' },
                { value: ShopOrderStatus.COMPLETED, title: 'Выдан' },
                { value: ShopOrderStatus.CANCELLED, title: 'Отменен' },
                {
                  value: ShopOrderStatus.ACCEPTED_BY_MERCHANT,
                  title: 'Принят',
                },
                {
                  value: ShopOrderStatus.APPROVED_BY_BANK,
                  title: 'В обработке',
                },
              ]"
              :value="orderStatus"
              v-model="orderStatus"
              @update:model-value="
                (value) => {
                  tableParams.filter.orderStatus =
                    value === 'all' ? undefined : value
                  orderStatus = value
                }
              "
            />
          </div>
          <div class="d-flex align-center gap-2 flex-wrap">
            <VSwitch
              v-for="(item, index) in filterItems"
              :key="index"
              v-model="tableParams.filter[item.value]"
              color="primary"
              :label="item.name"
              @click="clickFilter(item.value)"
            />
          </div>
        </div>
      </VCardText>
      <VDivider class="opacity" />
      <div v-if="isPreloader" class="d-flex justify-center align-center p-6">
        <VProgressCircular indeterminate color="primary" />
      </div>
      <div v-else-if="!rows?.length" class="pa-8 text-center text-secondary">
        Сообщения не найдены
      </div>
      <div v-else class="py-4 w-100">
        <div v-for="(order, index) in rows" :key="order.id">
          <VDivider v-if="index !== 0" class="mt-6 mb-6 opacity" />
          <KaspiReviewCard :message="order" />
        </div>
      </div>
    </div>
    <VDivider />
  </VCard>
  <div
    v-if="!isPreloader && isLoadedSuccess && rows?.length"
    class="d-flex align-center justify-space-between mt-4 gap-4 px-4 pb-4"
  >
    <span class="text-sm text-disabled d-none d-lg-block">
      {{ paginationData }}
    </span>
    <VPagination
      v-model="tableParams.pagination.currentPage"
      size="small"
      :total-visible="5"
      :length="totalPages"
    />
  </div>
</template>

<style scoped>
.review-low-rating {
  border-left: 4px solid red;
}

.opacity {
  opacity: 1;
}
</style>
