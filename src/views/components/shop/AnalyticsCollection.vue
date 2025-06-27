<script setup lang="ts">
import { IShopOfferPlan } from '@/shared/shop/shop'
import { ref, computed } from 'vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'
import senderRequest, { RequestResult } from '@/shared/request'
import { getUserData } from '@/app/router/utils'
import { useTradeProductStore } from '@/shared/TradeProduct/TradeProductStore'
import { isPartner } from '@/shared/auth/service'

const isDialogVisible = ref(false)
const { sendPost } = senderRequest()
const userData = getUserData()
const isUserPartner = isPartner(userData)

const newRating = ref<number | null>(null)
const newComment = ref<string>('')
const isSubmittingFeedback = ref(false)
const store = useTradeProductStore()

const formatDate = (dateString: string | Date) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''
  const day = `0${date.getDate()}`.slice(-2)
  const month = `0${Number(date.getMonth() + 1)}`.slice(-2)
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

const props = defineProps<{
  offerPlan: IShopOfferPlan | null
}>()

const formattedStartDate = computed(() => {
  return props.offerPlan?.startDate ? formatDate(props.offerPlan.startDate) : ''
})

const formattedEndDate = computed(() => {
  return props.offerPlan?.endDate ? formatDate(props.offerPlan.endDate) : ''
})

const showFeedbackForm = computed(() => {
  return (
    props.offerPlan &&
    (props.offerPlan.comment === null ||
      props.offerPlan.rating === null ||
      props.offerPlan.rating === 0)
  )
})

const openDialog = async () => {
  isDialogVisible.value = true
  if (showFeedbackForm.value) {
    newRating.value = props.offerPlan?.rating || null
    newComment.value = props.offerPlan?.comment || ''
  }

  if (!props.offerPlan || props.offerPlan.isSeen) return

  if (isUserPartner) {
    const { requestStatus, data } = <RequestResult>(
      await sendPost('/product-analytics/offer-plan/update', {
        id: props.offerPlan.id,
        isSeen: true,
      })
    )

    if (requestStatus) {
      await store.getShopOfferPlan(props.offerPlan.shopId)
    }
  }
}

const processedThumbnailUrl = (url: string) => {
  if (url && typeof url === 'string' && url.endsWith('small')) {
    return url.replace(/small$/, 'large')
  }
  return url
}

const formatPrice = (price: number | string) => {
  const numericPrice = typeof price === 'string' ? parseFloat(price) : price
  if (numericPrice === 0 || isNaN(numericPrice)) {
    return 'Неизвестно'
  }
  return `${numericPrice.toLocaleString('ru-RU')} ₸`
}

const submitFeedback = async () => {
  if (!props.offerPlan || isSubmittingFeedback.value) return

  isSubmittingFeedback.value = true

  const payload = {
    id: props.offerPlan.id,
    comment: newComment.value || undefined,
    rating: newRating.value === 0 ? undefined : newRating.value || undefined,
    isSeen: true,
  }

  const { requestStatus, data } = <RequestResult>(
    await sendPost('/product-analytics/offer-plan/update', payload)
  )

  if (requestStatus) {
    await store.getShopOfferPlan(props.offerPlan.shopId)
  }

  isSubmittingFeedback.value = false
}

defineExpose({
  openDialog,
})
</script>

<template>
  <VDialog v-model="isDialogVisible" scrollable persistent max-width="900">
    <VCard v-if="offerPlan">
      <DialogCloseBtn class="mt-2 mr-2" @click="isDialogVisible = false" />

      <VCardTitle class="d-flex justify-space-between align-center px-6 py-4">
        <h3 class="text-h6">Подборка товаров</h3>
        <VSpacer />
      </VCardTitle>

      <VCardText class="pb-0 pt-2 px-6">
        <p class="text-body-1 mb-4">
          На основе продаж недели
          <strong class="text-primary">{{ formattedStartDate }}</strong>
          -
          <strong class="text-primary">{{ formattedEndDate }}</strong>
        </p>

        <VDivider class="mb-4" />

        <VCard v-if="showFeedbackForm" flat border class="mb-6 pa-4">
          <VCardTitle class="text-h6 mb-2"
            >Ваше мнение ценно! Оцените эту подборку</VCardTitle
          >
          <VCardText>
            <div class="d-flex align-center justify-center mb-4">
              <span class="text-h6 me-2">Ваша оценка:</span>
              <VRating
                v-model="newRating"
                length="5"
                hover
                color="warning"
                size="large"
                :disabled="!isUserPartner"
              />
            </div>
            <VTextarea
              v-model="newComment"
              label="Ваш комментарий (необязательно)"
              rows="3"
              clearable
              variant="outlined"
              :disabled="!isUserPartner"
            />
          </VCardText>
          <VCardActions class="justify-end px-4 pb-2">
            <VBtn
              color="primary"
              :disabled="isSubmittingFeedback || newRating === null"
              :loading="isSubmittingFeedback"
              @click="submitFeedback"
            >
              Оставить отзыв
            </VBtn>
          </VCardActions>
        </VCard>
        <VRow>
          <VCol
            v-for="offer in offerPlan.offers"
            :key="offer.id"
            cols="12"
            sm="6"
            md="4"
            lg="4"
            class="d-flex justify-center"
          >
            <VCard flat border class="product-card d-flex flex-column">
              <div class="image-container">
                <VImg
                  :src="processedThumbnailUrl(offer.product.thumbnailUrl)"
                  :alt="offer.product.name"
                  aspect-ratio="1"
                  cover
                  class="rounded-t-lg"
                />
              </div>
              <VCardText
                class="flex-grow-1 d-flex flex-column justify-space-between"
              >
                <div>
                  <ProductTitle
                    :id="offer.product?.id"
                    :name="offer.product?.name"
                    class="line-clamp-2 mb-2"
                  />
                  <div class="d-flex align-center mb-1">
                    <VIcon
                      icon="tabler-star-filled"
                      size="18"
                      color="warning"
                      class="me-1"
                    />
                    <span class="text-subtitle-2 font-weight-medium">
                      {{ offer.product.rating?.toFixed(1) || 'N/A' }}
                    </span>
                    <span class="text-body-2 ml-1">
                      ({{ offer.product.reviewCount }} отзывов)
                    </span>
                  </div>
                  <div class="text-body-2 mb-2">
                    Заказов:
                    <span class="font-weight-medium">{{
                      offer.product.orderCount
                    }}</span>
                  </div>
                  <div class="text-body-2 mb-2">
                    Цена:
                    <span class="font-weight-medium">
                      {{ formatPrice(offer.product.price) }}
                    </span>
                  </div>
                  <div class="text-body-2">
                    Оборот:
                    <span class="font-weight-medium"
                      >{{
                        formatPrice(
                          offer.product.orderCount * offer.product.price,
                        )
                      }}
                    </span>
                  </div>
                </div>
              </VCardText>
            </VCard>
          </VCol>
          <VCol v-if="offerPlan.offers.length === 0" cols="12">
            <VAlert type="info" variant="tonal" class="text-center">
              Предложений для этой подборки пока нет.
            </VAlert>
          </VCol>
        </VRow>
      </VCardText>

      <VCardActions class="justify-end px-6 py-4">
        <VBtn
          variant="tonal"
          color="secondary"
          @click="isDialogVisible = false"
        >
          Закрыть
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped>
.image-container {
  width: 100%;
  padding-top: 100%;
  position: relative;
  overflow: hidden;
  border-radius: inherit;
  border-top-left-radius: var(--v-card-border-radius);
  border-top-right-radius: var(--v-card-border-radius);
}

.image-container .v-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 0;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 2.8em;
}

.product-card {
  width: 100%;
  max-width: 280px;
  min-height: 400px;
}
</style>
