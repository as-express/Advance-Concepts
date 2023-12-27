<script lang="ts" setup>
import type { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'

const { formatPhone } = formatUtils()

const TYPES = {
  LIKE: 'up',
  DISLIKE: 'down',
}

const {
  sendGet,
  sendPost,
} = senderRequest()

const isReviewDialogOpen = ref(false)
const reviewType = ref(TYPES.LIKE)
const comment = ref('')

const isPreloader = ref(true)
const isSendForm = ref(false)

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

const fetchManager = async () => {
  const { requestStatus, data } = <RequestResult> await sendGet('partner/get-manager', {})

  if (requestStatus) {
    const { entity } = data

    manager.value = entity
  }
  isPreloader.value = false
}

const selectReviewType = (type: string) => {
  reviewType.value = type
  isReviewDialogOpen.value = true
}

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('manager-review/form', {
    managerId: manager.value.id,
    type: reviewType.value,
    comment: comment.value,
  })

  if (requestStatus) {
    isReviewDialogOpen.value = false
    comment.value = ''
  }
  isSendForm.value = false
}

const refForm = ref<VForm>()

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}
</script>

<template>
  <section>
    <VCard>
      <VCardText>
        <h6 class="text-lg text-no-wrap font-weight-semibold mb-4">
          Моя статистика
        </h6>
        <VTimeline
          class="mt-4"
          align="start"
          justify="center"
          truncate-line="both"
          density="compact"
        >
          <!-- SECTION Timeline Item: Flight -->
          <VTimelineItem
            size="x-small"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="x-small">
                  <VIcon
                    size="16"
                    icon="tabler-list"
                    color="secondary"
                  />
                </VAvatar>
              </div>
            </template>

            <div class="d-flex justify-space-between text-subtitle-2">
              <span class="font-weight-regular">
                Всего партнеров
              </span>
              <span class="font-weight-semibold text-secondary">70</span>
            </div>
          </VTimelineItem>
          <VTimelineItem
            size="x-small"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="x-small">
                  <VIcon
                    size="16"
                    icon="tabler-cash"
                    color="success"
                  />
                </VAvatar>
              </div>
            </template>

            <div class="d-flex justify-space-between text-subtitle-2">
              <span class="font-weight-regular">
                Оплачиваемые
              </span>
              <span class="font-weight-semibold text-success">67</span>
            </div>
          </VTimelineItem>
          <VTimelineItem
            size="x-small"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="x-small">
                  <VIcon
                    size="16"
                    icon="tabler-cash-banknote-off"
                    color="warning"
                  />
                </VAvatar>
              </div>
            </template>

            <div class="d-flex justify-space-between text-subtitle-2">
              <span class="font-weight-regular">
                Активные бесплатные
              </span>
              <span class="font-weight-semibold text-warning">3</span>
            </div>
          </VTimelineItem>
          <VTimelineItem
            size="x-small"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="x-small">
                  <VIcon
                    size="16"
                    icon="tabler-compass-off"
                    color="error"
                  />
                </VAvatar>
              </div>
            </template>

            <div class="d-flex justify-space-between text-subtitle-2">
              <span class="font-weight-regular">
                Просроченные
              </span>
              <span class="font-weight-semibold text-error">0</span>
            </div>
          </VTimelineItem>
          <VTimelineItem
            size="x-small"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="x-small">
                  <VIcon
                    size="16"
                    icon="tabler-check"
                    color="success"
                  />
                </VAvatar>
              </div>
            </template>

            <div class="d-flex justify-space-between text-subtitle-2">
              <span class="font-weight-regular">
                Положительные отзывы
              </span>
              <span class="font-weight-semibold text-success">12</span>
            </div>
          </VTimelineItem>
          <VTimelineItem
            size="x-small"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="x-small">
                  <VIcon
                    size="16"
                    icon="tabler-x"
                    color="error"
                  />
                </VAvatar>
              </div>
            </template>

            <div class="d-flex justify-space-between text-subtitle-2">
              <span class="font-weight-regular">
                Отрицательные отзывы
              </span>
              <span class="font-weight-semibold text-error">3</span>
            </div>
          </VTimelineItem>
        </VTimeline>
      </VCardText>
    </VCard>
  </section>
</template>

<style lang="scss" scoped>
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}
</style>
