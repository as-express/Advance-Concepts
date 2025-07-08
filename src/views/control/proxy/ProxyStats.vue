<script lang="ts" setup>
import senderRequest, { type RequestResult } from '@/shared/request'

const collums = ref<Record<string, Record<string, number>>>({})

const { sendGet } = senderRequest()

const fetchCollums = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('control/mediator/get-stats', {})
  )

  if (requestStatus) collums.value = data
}

watchEffect(fetchCollums)

const mediatorList = computed(() => [
  {
    label: 'KASPI БОТ',
    key: 'bot',
  },
  {
    label: 'KASPI КАБИНЕТ',
    key: 'cabinet',
  },
  {
    label: 'KASPI XML',
    key: 'xml',
  },
])
</script>

<template>
  <VCard title="Показатели">
    <VDivider />
    <div class="position-relative">
      <div class="d-flex flex-wrap">
        <div v-for="item in mediatorList" :key="item.key" class="shopConfig">
          <VCardText>
            <div class="font-weight-semibold">{{ item.label }}</div>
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
                      <VIcon
                        size="16"
                        icon="tabler-clipboard-data"
                        color="secondary"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Всего </span>
                  <span class="font-weight-semibold">{{
                    collums[item.key]?.all ?? 0
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon
                        size="16"
                        icon="tabler-hourglass-empty"
                        color="success"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Активные </span>
                  <span class="font-weight-semibold">{{
                    collums[item.key]?.active ?? 0
                  }}</span>
                </div>
              </VTimelineItem>

              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-browser-x" color="error" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Заблокированные </span>
                  <span class="font-weight-semibold">{{
                    collums[item.key]?.blocked ?? 0
                  }}</span>
                </div>
              </VTimelineItem>
            </VTimeline>
          </VCardText>
        </div>
      </div>
    </div>
  </VCard>
</template>

<style lang="scss">
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}
.shopConfig {
  flex: 1 1 300px;
}
</style>
