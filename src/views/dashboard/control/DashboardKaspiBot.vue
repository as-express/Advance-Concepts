<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const { sendGet } = senderRequest()

const isPreloader = ref(false)

const state = ref({
  averageHigh: 0,
  averageMedium: 0,
  averageLow: 0,
  averageVeryLow: 0,
  averageNone: 0,
})

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('control/stats/get-detour', {})
  )
  if (requestStatus) state.value = data

  isPreloader.value = false
}

fetch()
</script>

<template>
  <VCard>
    <VRow no-gutters>
      <VCol cols="12" md="12">
        <VCardText>
          <h6
            class="text-lg text-no-wrap font-weight-semibold d-flex align-center gap-3"
          >
            <VIcon icon="tabler-run" color="success" />
            Скорость среднего обхода
          </h6>
          <div v-if="!isPreloader && state">
            <VTimeline
              class="mt-4"
              align="start"
              justify="center"
              truncate-line="both"
              density="compact"
            >
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-brand-speedtest" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Жесткий демпинг</span>
                  <span class="font-weight-semibold"
                    >{{
                      state.averageHigh
                        ? (state.averageHigh / 60).toFixed(1)
                        : '?'
                    }}
                    минут</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-brand-speedtest" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Средний демпинг </span>
                  <span class="font-weight-semibold"
                    >{{
                      state.averageMedium
                        ? (state.averageMedium / 60).toFixed(1)
                        : '?'
                    }}
                    минут</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-brand-speedtest" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Редкий демпинг </span>
                  <span class="font-weight-semibold"
                    >{{
                      state.averageLow
                        ? (state.averageLow / 60).toFixed(1)
                        : '?'
                    }}
                    минут</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-brand-speedtest" />
                    </VAvatar>
                  </div>
                </template>
                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Демпинга почти нет </span>
                  <span class="font-weight-semibold"
                    >{{
                      state.averageVeryLow
                        ? (state.averageVeryLow / 60).toFixed(1)
                        : '?'
                    }}
                    минут</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-brand-speedtest" />
                    </VAvatar>
                  </div>
                </template>
                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Демпинг отсутствует </span>
                  <span class="font-weight-semibold"
                    >{{
                      state.averageNone
                        ? (state.averageNone / 60).toFixed(1)
                        : '?'
                    }}
                    минут</span
                  >
                </div>
              </VTimelineItem>
            </VTimeline>
          </div>
          <div v-else-if="isPreloader" class="pa-6">
            <PreloaderCircular />
          </div>
          <div v-else class="mt-4 text-secondary">Данных ещё нет, ожидайте</div>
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
