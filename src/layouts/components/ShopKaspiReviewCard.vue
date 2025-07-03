<script setup lang="ts">
import senderRequest, { RequestResult } from '@/shared/request'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import KaspiReviewTemplates from '@/views/components/kaspi-reviews/templates-list.vue'
import KaspiReviewCreateModal from '@/views/components/kaspi-reviews/form.vue'
import ShopNumberModal from '@/views/components/kaspi-reviews/shop-numbers.vue'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import InstructionsModal from '@/views/components/kaspi-reviews/instructions.vue'
import { getUserData } from '@/app/router/utils'
import ConfirmationDialogWithLoader from '@/views/components/ConfirmationDialogWithLoader.vue'

const { sendGet, sendPost } = senderRequest()
const user = getUserData()
const timeDelays = {
  'Без задержки': 1,
  '15 мин': 15,
  '1 час': 60,
  '2 часа': 120,
  '4 часа': 240,
  '8 часов': 480,
  // '12 часов': 720,
  '16 часов': 960,
  '24 часа': 1440,
}

const messageIntervals = {
  '1 мин': 1,
  '5 мин': 5,
  '10 мин': 10,
  '15 мин': 15,
  '30 мин': 30,
}

const isStatsPreloader = ref(true)
const showTemplateAttachModal = ref(false)
const stats = ref<IShopStats>()
const isCreateKaspiReviewVisible = ref(false)
const isConfirmationDialogVisible = ref(false)
const isShowInstructions = ref(false)
const isPreloader = ref<boolean | string>(false)
let timerId: ReturnType<typeof setTimeout> | null = null
const imageUrl = ref<null | string>(null)
const isShowShopNumbers = ref(false)
const selectedCompletedMessageDelay = ref(null)
const selectedInteralForMessages = ref(null)
const isDeleteWaitingMessagesDialogOpen = ref(false)
const isDeleteWaitingMessagesWithStatusDialog = ref(false)
const selectedMessageStatusToUpdate = ref()
const isPreloaderDeleteWaiting = ref(false)
const dialogConfirmationDeleteWaitingMessagesWithPreloader = ref(
  <InstanceType<typeof ConfirmationDialogWithLoader> | null>null,
)
const dialogConfirmationDeleteWaitingMessagesWithStatusPreloader = ref(
  <InstanceType<typeof ConfirmationDialogWithLoader> | null>null,
)
const orderStatuses = ref([])

const statuses = ref([
  { label: 'Новые', value: 'NEW' },
  { label: 'Отмененные', value: 'CANCELLED' },
  { label: 'Завершенные', value: 'COMPLETED' },
  { label: 'Postomat', value: 'POSTOMAT' },
  { label: 'Express', value: 'EXPRESS' },
])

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
}

interface IShopStats {
  totalSent: number
  totalWaiting: number
  totalReviews: number
}

const props = defineProps<{
  shop: IShop
}>()

const fetchShopStats = async () => {
  isStatsPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-review-stats', { shopId: props.shop.id })
  )

  if (requestStatus) {
    stats.value = data
    selectedCompletedMessageDelay.value = data.completedMessageDelay
    selectedInteralForMessages.value = data.messageInterval
    orderStatuses.value = data.allowedStatuses
  }

  isStatsPreloader.value = false
}

const updateMessageDelayAndInterval = async () => {
  isPreloader.value = true

  await sendPost('shop/update-message-delay', {
    shopId: props.shop.id,
    messageInterval: selectedInteralForMessages.value,
    completedMessageDelay: selectedCompletedMessageDelay.value,
  })

  isPreloader.value = false
}

const confirm = async (isConfirmed: boolean) => {
  if (!confirm) return (isConfirmationDialogVisible.value = false)

  const { requestStatus, data } = <RequestResult>(
    await sendPost('partner/activate-kaspi-review-test', {})
  )
  emit('update')

  isConfirmationDialogVisible.value = false
}

const deleteMessages = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus, data } = <RequestResult>(
    await sendPost('control/shop/delete-waiting-messages', {
      shopId: props.shop.id,
    })
  )

  if (dialogConfirmationDeleteWaitingMessagesWithPreloader.value)
    dialogConfirmationDeleteWaitingMessagesWithPreloader.value.triggerFinishConfirm()

  fetchShopStats()
}

const deleteMessagesWithStatus = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus, data } = <RequestResult>(
    await sendPost('control/shop/delete-waiting-messages-with-status', {
      shopId: props.shop.id,
      status: selectedMessageStatusToUpdate.value,
    })
  )

  if (dialogConfirmationDeleteWaitingMessagesWithStatusPreloader.value)
    dialogConfirmationDeleteWaitingMessagesWithStatusPreloader.value.triggerFinishConfirm()

  fetchShopStats()
}

const handleMessageStatusPermission = async (value, isChecked) => {
  isPreloader.value = true

  if (isChecked) {
    if (!orderStatuses.value.includes(value)) {
      await sendPost('control/shop/update-messages-statuses', {
        shopId: props.shop.id,
        allowedStatus: value,
        mode: 'add',
      })
      orderStatuses.value.push(value)
    }
  } else {
    isDeleteWaitingMessagesWithStatusDialog.value = true
    selectedMessageStatusToUpdate.value = value
    await sendPost('control/shop/update-messages-statuses', {
      shopId: props.shop.id,
      allowedStatus: value,
      mode: 'remove',
    })
    orderStatuses.value = orderStatuses.value.filter((v) => v !== value)
  }

  isPreloader.value = false
}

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
            <span>Оставлено отзывов</span>
            <span class="font-weight-medium"
              >{{ stats.totalReviews ? stats.totalReviews : 0 }} шт</span
            >
          </div>
          <div class="d-flex justify-space-between mb-1 px-4">
            <span>В очереди</span>
            <span class="font-weight-medium"
              >{{ stats.totalWaiting ? stats.totalWaiting : 0 }} шт</span
            >
          </div>
        </div>
        <div
          v-if="
            props.shop.isTestPeriodKaspiReview || props.shop.isKaspiReviewsOn
          "
          class="border-b pb-2 mb-2 px-4 mt-2"
        >
          <span>
            <VSelect
              label="Интервал отправки сообщений"
              variant="outlined"
              item-title="key"
              item-value="value"
              :items="
                Object.entries(messageIntervals).map(([key, value]) => ({
                  key,
                  value,
                }))
              "
              v-model="selectedInteralForMessages"
              density="compact"
              @update:modelValue="updateMessageDelayAndInterval"
            />
          </span>
        </div>
        <div
          v-if="
            props.shop.isTestPeriodKaspiReview || props.shop.isKaspiReviewsOn
          "
          class="border-b pb-2 mb-2 px-4 mt-2"
        >
          <span>
            <VSelect
              label="Задержка для выданных заказов"
              variant="outlined"
              item-title="key"
              item-value="value"
              :items="
                Object.entries(timeDelays).map(([key, value]) => ({
                  key,
                  value,
                }))
              "
              v-model="selectedCompletedMessageDelay"
              density="compact"
              @update:modelValue="updateMessageDelayAndInterval"
            />
          </span>
        </div>
        <div
          v-if="
            props.shop.isTestPeriodKaspiReview || props.shop.isKaspiReviewsOn
          "
          class="d-flex flex-column align-end px-5 py-2 border-b"
        >
          <p class="d-flex justify-center w-100">
            Отправка сообщений по статусам
          </p>
          <div
            v-for="status in statuses"
            :key="status.value"
            class="d-flex justify-space-between align-center w-100"
          >
            <span>{{ status.label }}</span>
            <VSwitch
              :model-value="orderStatuses.includes(status.value)"
              @update:modelValue="
                (checked) =>
                  handleMessageStatusPermission(status.value, checked)
              "
              color="primary"
              hide-details
            />
          </div>
        </div>
        <div class="d-flex justify-space-between mb-1 px-4">
          <div
            class="w-100 py-2 d-flex align-center justify-center gap-1 flex-column"
          >
            <div
              v-if="[2068, 1789, 1619, 1528, 22, 36230].includes(user.partnerId)"
              class="mb-2"
            >
              <VBtn
                size="small"
                color="light-success"
                @click="isShowInstructions = true"
              >
                Инструкция для товара
              </VBtn>
            </div>
            <div>
              <div
                v-if="
                  props.shop.isTestPeriodKaspiReview ||
                  props.shop.isKaspiReviewsOn
                "
                class="d-flex flex-start gap-2"
              >
                <VBtn
                  @click="isDeleteWaitingMessagesDialogOpen = true"
                  size="small"
                  color="error"
                  :loading="isPreloaderDeleteWaiting"
                >
                  Удалить сообщения в очереди
                </VBtn>
              </div>
            </div>
            <div
              v-if="
                props.shop.isTestPeriodKaspiReview ||
                props.shop.isKaspiReviewsOn
              "
              class="d-flex gap-2 p-4"
            >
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
            <div>
              <div class="d-flex gap-2">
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
                  Номера магазина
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
  <ShopNumberModal
    v-if="isShowShopNumbers"
    :shop="props.shop"
    @close="isShowShopNumbers = false"
  />
  <InstructionsModal
    v-if="isShowInstructions"
    :shop="props.shop"
    @close="isShowInstructions = false"
  />
  <ConfirmationDialogWithLoader
    v-model:isDialogVisible="isDeleteWaitingMessagesDialogOpen"
    confirmation-msg="Вы уверены что хотите удалить сообщения в очереди?"
    additional-color="warning"
    btn-text="Удалить"
    ref="dialogConfirmationDeleteWaitingMessagesWithPreloader"
    @confirm="deleteMessages"
  />
  <ConfirmationDialogWithLoader
    v-model:isDialogVisible="isDeleteWaitingMessagesWithStatusDialog"
    confirmation-msg="Хотите удалить сообщения с этим статусом в очереди?"
    additional-color="warning"
    btn-text="Удалить"
    ref="dialogConfirmationDeleteWaitingMessagesWithStatusPreloader"
    @confirm="deleteMessagesWithStatus"
  />
</template>
