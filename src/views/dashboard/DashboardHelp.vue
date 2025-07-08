<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import { CDN_URL } from '@/shared/consts'
import { requiredValidator } from '@validators'

const { formatPhone } = formatUtils()

const TYPES = {
  LIKE: 'up',
  DISLIKE: 'down',
}

const { sendGet, sendPost } = senderRequest()

const isReviewDialogOpen = ref(false)
const reviewType = ref(TYPES.LIKE)
const comment = ref('')

const isPreloader = ref(true)
const isSendForm = ref(false)
const selectedForReviewManagerId = ref()

interface Manager {
  id: number
  name: string
  phone: string
  avatar: string
}

const manager = ref<Manager>({
  id: 0,
  name: '',
  phone: '',
  avatar: '',
})

const supportManager = ref<Manager>({
  id: 0,
  name: '',
  phone: '',
  avatar: '',
})

const fetchManager = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('partner/manager/get', {})
  )

  if (requestStatus && data.manager) manager.value = data.manager
  if (requestStatus && data.supportManager)
    supportManager.value = data.supportManager

  isPreloader.value = false
}

fetchManager()

const selectReviewType = (type: string, managerId: number) => {
  reviewType.value = type
  isReviewDialogOpen.value = true
  selectedForReviewManagerId.value = managerId
}

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('media/manager-review/create', {
      managerId: selectedForReviewManagerId.value,
      type: reviewType.value,
      comment: comment.value,
    })
  )

  if (requestStatus) {
    isReviewDialogOpen.value = false
    comment.value = ''
  }
  isSendForm.value = false
}

const refForm = ref<VForm>()

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid) await sendForm()
  })
}
</script>

<template>
  <section>
    <VCard>
      <VCardText>
        <div v-if="manager.id || supportManager.id">
          <div>
            <h6 class="text-lg text-no-wrap font-weight-semibold mb-4">
              {{
                manager.id &&
                supportManager.id &&
                manager.id !== supportManager.id
                  ? $t('pages.dashboard.help.your-payment-manager')
                  : $t('pages.dashboard.help.your-personal-manager')
              }}
            </h6>

            <div
              v-if="!isPreloader && manager.id !== 0"
              class="d-flex align-center mb-4"
            >
              <VAvatar size="100" class="mr-4">
                <VImg
                  v-if="manager?.avatar"
                  cover
                  :src="`${CDN_URL}${manager.avatar}`"
                />
                <VIcon v-else icon="tabler-user" />
              </VAvatar>
              <div>
                <h4>{{ manager.name }}</h4>
                <p class="font-italic mb-0 mt-1">
                  {{ $t('pages.dashboard.help.will-help-you') }}
                  <span style="font-style: normal">🤓</span><br />
                  {{ $t('pages.dashboard.help.my-cell-phone') }}
                  {{ formatPhone(manager.phone, false) }}
                </p>
                <div class="mt-3">
                  <VBtn
                    variant="tonal"
                    size="small"
                    color="success"
                    icon="tabler-thumb-up"
                    class="mr-2"
                    @click="selectReviewType(TYPES.LIKE, manager.id)"
                  />
                  <VBtn
                    variant="tonal"
                    size="small"
                    color="error"
                    icon="tabler-thumb-down"
                    @click="selectReviewType(TYPES.DISLIKE, manager.id)"
                  />
                </div>
              </div>
            </div>
          </div>
          <VDivider />
          <div v-if="supportManager.id && supportManager.id !== manager.id">
            <h6 class="text-lg text-no-wrap font-weight-semibold mb-4 mt-4">
              {{ $t('pages.dashboard.help.your-support-manager') }}
            </h6>

            <div
              v-if="!isPreloader && supportManager.id !== 0"
              class="d-flex align-center"
            >
              <VAvatar size="100" class="mr-4">
                <VImg
                  v-if="supportManager?.avatar"
                  cover
                  :src="`${CDN_URL}${supportManager.avatar}`"
                />
                <VIcon v-else icon="tabler-user" />
              </VAvatar>
              <div>
                <h4>{{ supportManager.name }}</h4>
                <p class="font-italic mb-0 mt-1">
                  {{ $t('pages.dashboard.help.will-help-you') }}
                  <span style="font-style: normal">🤓</span><br />
                  {{ $t('pages.dashboard.help.my-cell-phone') }}
                  {{ formatPhone(supportManager.phone, false) }}
                </p>
                <div class="mt-3">
                  <VBtn
                    variant="tonal"
                    size="small"
                    color="success"
                    icon="tabler-thumb-up"
                    class="mr-2"
                    @click="selectReviewType(TYPES.LIKE, supportManager.id)"
                  />
                  <VBtn
                    variant="tonal"
                    size="small"
                    color="error"
                    icon="tabler-thumb-down"
                    @click="selectReviewType(TYPES.DISLIKE, supportManager.id)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <PreloaderCircular v-else-if="isPreloader" class="pa-8" />
        <div v-else class="text-center d-flex flex-column gap-1">
          <span class="font-weight-semibold">
            {{ $t('pages.dashboard.help.need-help') }}
          </span>
          <span class="mt-2 text-secondary">
            {{ $t('pages.dashboard.help.tech-support-cell-phone') }}
          </span>
          <span class="font-weight-bold">+7 747 904 1331</span>
          <span class="font-weight-bold">+7 778 840 7178</span>
          <span class="font-weight-bold">+7 778 859 4643</span>
        </div>
      </VCardText>
      <VDivider />
      <VCardText>
        <div>
          {{ $t('pages.dashboard.help.be-notified') }}
          <br />
          {{ $t('pages.dashboard.help.subscribe-to-telegram') }}
          <a
            class="text-link"
            href="https://t.me/demetra_systems"
            target="_blank"
          >
            demetra_systems
          </a>
        </div>
      </VCardText>
    </VCard>
    <VDialog v-model="isReviewDialogOpen" scrollable persistent max-width="500">
      <DialogCloseBtn @click="isReviewDialogOpen = false" />

      <VCard>
        <VForm ref="refForm" @submit.prevent="onSubmit">
          <VCardItem class="pb-5">
            {{ $t('pages.dashboard.feedback.review-manager') }}
            <VCardTitle></VCardTitle>
          </VCardItem>

          <VCardText class="d-flex align-start">
            <VAvatar
              :color="reviewType === 'up' ? 'success' : 'error'"
              size="80"
              rounded="0"
              class="mr-6 cursor-pointer"
              @click="selectReviewType(reviewType === 'up' ? 'down' : 'up')"
            >
              <VIcon :icon="`tabler-thumb-${reviewType}`" size="40" />
            </VAvatar>
            <VTextarea
              v-model="comment"
              :rules="[requiredValidator]"
              label="Отзыв о личном менеджере"
            />
          </VCardText>
          <VCardText class="d-flex justify-end flex-wrap gap-3 pt-5">
            <SubmitBtn :preloader="isSendForm" />
            <VBtn
              color="secondary"
              variant="tonal"
              @click="isReviewDialogOpen = false"
            >
              Закрыть
            </VBtn>
          </VCardText>
        </VForm>
      </VCard>
    </VDialog>
  </section>
</template>
