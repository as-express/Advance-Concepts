<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import { useSocketIO } from '@/plugins/socket.io'
import { SOCKET_EVENTS } from '@/plugins/consts'

const { socket } = useSocketIO()

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(true)

const state = ref({
  queueProductQuantity: '0',
  queueProductSmallQuantity: '0',
  productFinishCounter: '0',
  success: '0',
  error: '0',
})

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop-kaspi-bot/get-state', {})
  if (requestStatus)
    state.value = data.state

  isPreloader.value = false
}

// fetch()

socket.on(SOCKET_EVENTS.UPDATE_KASPI_BOT_STATE, () => {
  fetch()
})
</script>

<template>
  <VCard>
    <VRow no-gutters>
      <VCol
        cols="12"
        md="12"
      >
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold d-flex align-center gap-3">
            <VIcon
              icon="tabler-run"
              color="success"
            />
            Показатели KASPI БОТ
          </h6>
          <div v-if="!isPreloader && state">
            <VTimeline
              class="mt-4"
              align="start"
              justify="center"
              truncate-line="both"
              density="compact"
            >
              <VTimelineItem
                size="x-small"
                fill-dot
              >
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon
                        size="16"
                        icon="tabler-brand-speedtest"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Скорость в секунду
                  </span>
                  <span class="font-weight-semibold">{{ state.success }} / сек.</span>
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
                        icon="tabler-brand-speedtest"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Скорость в минуту
                  </span>
                  <span class="font-weight-semibold">{{ state.successMin }} / мин.</span>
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
                        icon="tabler-box-seam"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Из кэша
                  </span>
                  <span class="font-weight-semibold">{{ state.fromCache }} / сек.</span>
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
                        icon="tabler-exclamation-circle"
                      />
                    </VAvatar>
                  </div>
                </template>
                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Ошибки
                  </span>
                  <span class="font-weight-semibold">{{ state.errors }} / сек.</span>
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
                        icon="tabler-percentage"
                      />
                    </VAvatar>
                  </div>
                </template>
                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Процент ошибок
                  </span>
                  <span class="font-weight-semibold">{{ state.percentError }}%</span>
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
                        icon="tabler-git-pull-request"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Всего запросов
                  </span>
                  <span class="font-weight-semibold">{{ state.sendRequests }} / мин.</span>
                </div>
              </VTimelineItem>
            </VTimeline>
          </div>
          <div
            v-else-if="isPreloader"
            class="pa-6"
          >
            <PreloaderCircular />
          </div>
          <div
            v-else
            class="mt-4 text-secondary"
          >
            Данных ещё нет, ожидайте
          </div>
        </VCardText>
      </VCol>
    </VRow>
  </VCard>
</template>

<style lang="scss" scoped>
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}
</style>
