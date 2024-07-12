<script setup lang="ts">
import senderRequest, { RequestResult } from '@/shared/request'

const { sendGet } = senderRequest()

const isStatsPreloader = ref(true)
const showTemplateAttachModal = ref(false)

const props = defineProps<{
  shop: IMarketplaceShop
}>()

const shop = props.shop
const stats = computed(() => {
  return shop.stats
})

const fetchShopStats = async () => {
  isStatsPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/stats', { id: props.shop.id }, 'leaders')
  )

  if (requestStatus) {
    shop.stats = data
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
        <a
          target="_blank"
          :href="`https://2gis.kz/almaty/firm/${shop.externalId}/tab/reviews`"
          class="text-h5 font-weight-bold mr-4"
        >
          {{ shop.name }}
        </a>
      </div>
      <div class="w-100 mt-4 text-sm">
        <div class="d-flex justify-space-between border-b pb-2 mb-2 px-4">
          <span>Добавлена</span>
          <BaseFormatDate class="font-weight-medium" :date="shop.createdDate" />
        </div>
        <BasePreloader :size="25" v-if="isStatsPreloader" />
        <div v-else class="border-b">
          <div class="d-flex justify-space-between mb-1 px-4">
            <span>Отправлено</span>
            <span class="font-weight-medium">{{ stats.messages.sent }} шт</span>
          </div>
          <div class="d-flex justify-space-between mb-1 px-4">
            <span>В очереди</span>
            <span class="font-weight-medium"
              >{{ stats.messages.waiting }} шт</span
            >
          </div>
        </div>
        <div class="d-flex justify-space-between mb-1 px-4">
          <div
            class="w-100 py-2 d-flex align-center justify-center gap-1 flex-column"
          >
            <div
              v-if="!shop.messageTemplate"
              class="font-weight-bold text-error text-center"
            >
              У магазина не используется шаблон
            </div>
            <VBtn
              size="small"
              color="light-info"
              @click="showTemplateAttachModal = true"
            >
              {{ shop.messageTemplate ? 'Поменять' : 'Использовать' }} шаблон
            </VBtn>
          </div>
        </div>
      </div>
    </div>
  </VCard>
  <MarketplaceAttachTemplateModal
    :shop="shop"
    v-model="showTemplateAttachModal"
  />
</template>
