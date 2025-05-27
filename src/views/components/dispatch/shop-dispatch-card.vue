<script setup lang="ts">
import senderRequest, { RequestResult } from '@/shared/request'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import KaspiReviewTemplates from '@/views/components/kaspi-reviews/templates-list.vue'
import KaspiReviewCreateModal from '@/views/components/kaspi-reviews/form.vue'
import ShopNumberModal from '@/views/components/kaspi-reviews/shop-numbers.vue'
import DispatchNumberModal from './dispatch-number.vue'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import MassDispatchModal from '@/views/components/dispatch/excel-dispatch.vue'
import KaspiReviewOrdersDispatchModal from '@/views/components/dispatch/orders-dispatch-modal.vue'

const { sendGet, sendPost } = senderRequest()

const isStatsPreloader = ref(true)
const showTemplateAttachModal = ref(false)
const stats = ref<IShopStats>()
const isCreateKaspiReviewVisible = ref(false)
const isConfirmationDialogVisible = ref(false)
const isShowShopNumbers = ref(false)
const isOpenMassDispatchModal = ref(false)
const showDispatchModal = ref(false)
const isPreloader = ref<boolean | string>(false)
let timerId: ReturnType<typeof setTimeout> | null = null
const imageUrl = ref<null | string>(null)

interface Emit {
  (e: 'update'): void
}
const emit = defineEmits<Emit>()

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
  endTestPeriodKaspiReviewDate: Date
  isTestPeriodKaspiReview: boolean
  isKaspiReviewsOn: boolean
  isUsedTestPeriodKaspiReview: boolean
  uniqueId: string
}

interface IShopStats {
  totalSent: number
  totalWaiting: number
}

const props = defineProps<{
  shop: IShop
}>()
const getQR = async () => {
  isPreloader.value = 'white'

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-qr-code-whatsapp-channel', {
      shopId: props.shop.id,
    })
  )

  if (requestStatus) {
    imageUrl.value = data
    timerId = null
    timerId = setTimeout(() => {
      imageUrl.value = ''
      timerId = null
    }, 60000)
  }
  isPreloader.value = false
}

const fetchShopStats = async () => {
  isStatsPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-dispatch-stats', { shopId: props.shop.id })
  )

  if (requestStatus) {
    stats.value = data
  }

  isStatsPreloader.value = false
}

const confirm = async (isConfirmed: boolean) => {
  if (!confirm) return (isConfirmationDialogVisible.value = false)

  const { requestStatus, data } = <RequestResult>(
    await sendPost('partner/activate-kaspi-review-test', {})
  )
  emit('update')

  isConfirmationDialogVisible.value = false
}
watch(props, () => {
  fetchShopStats()
})

onMounted(() => {
  fetchShopStats()
})
</script>

<template>
  <VCard class="mt-6">
    <div class="d-flex flex-column align-center">
      <div class="d-flex align-center pa-4">
        {{ props.shop.name }}
      </div>
      <div class="w-100 mt-4 text-sm">
        <div class="d-flex justify-space-between border-b pb-2 mb-2 px-4">
          <span>Добавлен</span>
          <BaseFormatDate
            class="font-weight-medium"
            :date="props.shop.createdDate"
          />
        </div>
        <div class="d-flex justify-space-between border-b pb-2 mb-2 px-4">
          <span>Статус</span>
          <span
            v-if="
              props.shop.endTestPeriodKaspiReviewDate &&
              props.shop.isTestPeriodKaspiReview === true
            "
            class="text-warning"
            >Тестовый период до
            <BaseFormatDate
              class="font-weight-medium"
              :date="props.shop.endTestPeriodKaspiReviewDate"
          /></span>
          <span
            v-else-if="props.shop.isKaspiReviewsOn === true"
            class="text-success"
          >
            Активен
          </span>
          <span v-else class="text-error"> Неактивен </span>
        </div>
        <PreloaderCircular :size="25" v-if="isStatsPreloader" />
        <div v-else class="border-b">
          <div class="d-flex justify-space-between mb-1 px-4">
            <span>Отправлено</span>
            <span class="font-weight-medium"
              >{{ stats?.totalSent ? stats.totalSent : 0 }} шт</span
            >
          </div>
          <div class="d-flex justify-space-between mb-1 px-4">
            <span>В очереди</span>
            <span class="font-weight-medium"
              >{{ stats.totalWaiting ? stats.totalWaiting : 0 }} шт</span
            >
          </div>
        </div>
        <div class="d-flex justify-space-between mb-1 px-4">
          <div
            class="w-100 py-2 d-flex align-center justify-center gap-1 flex-column"
          >
            <div
              v-if="
                !props.shop.isUsedTestPeriodKaspiReview &&
                !props.shop.isKaspiReviewsOn
              "
            >
              <VBtn
                size="small"
                color="primary"
                @click="isConfirmationDialogVisible = true"
              >
                Активировать Тестовый период
              </VBtn>
            </div>
            <div v-else class="d-flex gap-2 p-4"
            >
              <VBtn 
                  size="small"
                  color="primary"
                  @click="showDispatchModal = true"
                >
                  Рассылка по заказам
                </VBtn>
            </div>
            <div v-if="props.shop.id === 2986 || props.shop.id === 3261">
              <div class="d-flex gap-2">
                <VBtn
                  @click="isOpenMassDispatchModal = true"
                  size="small"
                  color="primary"
                >
                  Excel рассылка
                </VBtn>
              </div>
            </div>
            <div>
              <div v-if="props.shop.isTestPeriodKaspiReview || props.shop.isKaspiReviewsOn" class="d-flex gap-2">
                <VBtn
                  @click="getQR"
                  size="small"
                  color="primary"
                  :loading="isPreloader"
                >
                  Добавить номер
                </VBtn>
                <VBtn
                  size="small"
                  color="success"
                  @click="isShowShopNumbers = true"
                >
                  Выбрать номер
                </VBtn>
              </div>
              <VImg v-if="imageUrl" :src="imageUrl" alt="QR" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </VCard>
  <KaspiReviewTemplates
    v-if="showTemplateAttachModal"
    :shop="props.shop"
    @close="showTemplateAttachModal = false"
  />
  <KaspiReviewOrdersDispatchModal 
    v-if="showDispatchModal"     
    :shop="props.shop"
    @close="showDispatchModal = false"
  />
  <KaspiReviewCreateModal
    v-if="isCreateKaspiReviewVisible"
    :shop="props.shop"
    @close="isCreateKaspiReviewVisible = false"
  />
  <ConfirmationDialog
    confirmation-msg="Вы уверены что хотите активировать тестовый период на KASPI отзывы?"
    :is-dialog-visible="isConfirmationDialogVisible"
    @cancel="isConfirmationDialogVisible = false"
    @confirm="confirm"
    :persistent-prop="true"
  />
  <DispatchNumberModal
    v-if="isShowShopNumbers"
    :shop="props.shop"
    @close="isShowShopNumbers = false"
  />
  <MassDispatchModal
    v-if="isOpenMassDispatchModal"
    :shop-id="props.shop.id"
    @close="isOpenMassDispatchModal = false"
  />
</template>
