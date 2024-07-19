<script setup lang="ts">
import senderRequest, { RequestResult } from '@/shared/request'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import KaspiReviewTemplates from '@/views/components/kaspi-reviews/templates-list.vue'
import KaspiReviewCreateModal from '@/views/components/kaspi-reviews/form.vue'

const { sendGet } = senderRequest()

const isStatsPreloader = ref(true)
const showTemplateAttachModal = ref(false)
const stats = ref()
const isCreateKaspiReviewVisible = ref(false)

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
  endTestPeriodKaspiReviewDate: Date
  isTestPeriodKaspiReview: boolean
}

interface IShopStats {
  sentMessages: number
  waitingMessages: number
}

const props = defineProps<{
  shop: IShop
}>()

const shop = props.shop

const fetchShopStats = async () => {
  isStatsPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-review-stats', { shopId: props.shop.id })
  )

  if (requestStatus) {
    stats.value = data
  }

  isStatsPreloader.value = false
}

onMounted(() => {
  fetchShopStats()
})
</script>

<template>
  <VCard class="mt-6">
    <div class="d-flex flex-column align-center">
      <div class="d-flex align-center pa-4">
        {{ shop.name }}
      </div>
      <div class="w-100 mt-4 text-sm">
        <div class="d-flex justify-space-between border-b pb-2 mb-2 px-4">
          <span>Добавлен</span>
          <BaseFormatDate class="font-weight-medium" :date="shop.createdDate" />
        </div>
        <div class="d-flex justify-space-between border-b pb-2 mb-2 px-4">
          <span>Статус</span>
          <span
            v-if="
              shop.endTestPeriodKaspiReviewDate &&
              shop.isTestPeriodKaspiReview === true
            "
            class="text-warning"
            >Тестовый период до
            <BaseFormatDate
              class="font-weight-medium"
              :date="shop.endTestPeriodKaspiReviewDate"
          /></span>
        </div>
        <PreloaderCircular :size="25" v-if="isStatsPreloader" />
        <div v-else class="border-b">
          <div class="d-flex justify-space-between mb-1 px-4">
            <span>Отправлено</span>
            <span class="font-weight-medium"
              >{{ stats.sentMessages ? stats.sentMessages : 0 }} шт</span
            >
          </div>
          <div class="d-flex justify-space-between mb-1 px-4">
            <span>В очереди</span>
            <span class="font-weight-medium"
              >{{ stats.waitingMessages ? stats.waitingMessages : 0 }} шт</span
            >
          </div>
        </div>
        <div class="d-flex justify-space-between mb-1 px-4">
          <div
            class="w-100 py-2 d-flex align-center justify-center gap-1 flex-column"
          >
            <div class="d-flex flex-column gap-2">
              <VBtn
                size="small"
                color="light-info"
                @click="showTemplateAttachModal = true"
              >
                Список шаблонов
              </VBtn>
              <VBtn
                @click="isCreateKaspiReviewVisible = true"
                size="small"
                color="light-success"
              >
                Добавить шаблон
              </VBtn>
            </div>
          </div>
        </div>
      </div>
    </div>
  </VCard>
  <KaspiReviewTemplates
    v-if="showTemplateAttachModal"
    :shop="shop"
    @close="showTemplateAttachModal = false"
  />
  <KaspiReviewCreateModal
    v-if="isCreateKaspiReviewVisible"
    :shop="shop"
    @close="isCreateKaspiReviewVisible = false"
  />
</template>
