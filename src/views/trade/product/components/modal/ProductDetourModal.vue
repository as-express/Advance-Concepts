<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const { formatNumber, formatHumanGraduation } = formatUtils()

interface Props {
  payload: {
    shopId: number
    productId: string
    cityName: string
    cityId: string
  }
}

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(false)
const isDialogVisible = true

interface Emit {
  (e: 'close'): void
}

const close = () => {
  emit('close')
}

const detourInfo = ref()

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop/product/city/get-detour', {
    shopId: props.payload.shopId,
    productId: props.payload.productId,
    cityId: props.payload.cityId,
  })

  if (requestStatus)
    detourInfo.value = data.detourInfo

  isPreloader.value = false
}

fetch()
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    persistent
    width="500"
  >
    <DialogCloseBtn @click="close" />

    <VCard :title="props.payload.cityName">
      <VDivider class="mt-4" />
      <div v-if="!isPreloader && detourInfo">
        <div
          v-for="(offer, key) in detourInfo.offers"
          :key="key"
        >
          <VDivider v-if="key !== 0" />
          <VCardText class="pt-4 pb-4 text-sm">
            <div class="d-flex justify-space-between">
              <div>
                <span class="pr-2 font-weight-bold">{{ key + 1 }}</span>
                <a
                  class="text-link font-weight-semibold text-sm"
                  target="_blank"
                  :href="`https://kaspi.kz/shop/info/merchant/${offer.merchantId}/address-tab/`"
                >{{ offer.merchantName }}</a>
                <div class="d-flex align-center">
                  <VRating
                    v-model="offer.merchantRating"
                    class="ml-n1"
                    density="compact"
                    readonly
                    size="x-small"
                  />
                  <div class="pt-1 ml-1">
                    <a
                      target="_blank"
                      :href="`https://kaspi.kz/shop/info/merchant/${offer.merchantId}/reviews-tab/?merchantId=${offer.merchantId}`"
                      class="text-secondary"
                    >
                      ({{ offer.merchantReviewsQuantity }} {{ formatHumanGraduation(offer.merchantReviewsQuantity, ['отзыв', 'отзыва', 'отзывов']) }})
                    </a>
                  </div>
                </div>
                <div class="mt-2">
                  <VChip
                    v-if="offer.pickup"
                    size="x-small"
                    color="success"
                    rounded="0"
                    class="mr-2"
                  >
                    Самовывоз
                  </VChip>
                  <VChip
                    v-if="offer.kaspiDelivery"
                    size="x-small"
                    color="error"
                    rounded="0"
                  >
                    KASPI доставка
                  </VChip>
                  <VChip
                    v-else
                    size="x-small"
                    color="warning"
                    rounded="0"
                  >
                    Доставка
                  </VChip>
                </div>
                <div class="mt-2">
                  <a
                    class="text-secondary text-sm"
                    target="_blank"
                    :href="`https://kaspi.kz/shop/search/?q=%3AallMerchants%3A${offer.merchantId}`"
                  >смотреть товары</a>
                </div>
              </div>
              <div class="font-weight-semibold">
                {{ formatNumber(offer.price) }} ₸
              </div>
            </div>
          </VCardText>
        </div>
      </div>
      <VCardText
        v-else-if="!detourInfo"
      >
        <span class="text-secondary">Данные отсутствуют или бот ещё не обходил.</span>
      </VCardText>
      <VCardText v-else>
        <PreloaderCircular class="pa-4" />
      </VCardText>
    </VCard>
  </VDialog>
</template>
