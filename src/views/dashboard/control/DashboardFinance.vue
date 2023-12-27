<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import congoImg from '@/assets/images/illustrations/congo-illustration.png'

const {
  sendGet,
} = senderRequest()

const { formatNumber } = formatUtils()

const preloader = ref(true)
const partnerBalance = ref(null)
const userData = JSON.parse(localStorage.getItem('userData') || 'null')

const fetch = async () => {
  preloader.value = true

  const res = <RequestResult> await sendGet('partner/get-balance', {})
  if (res.requestStatus) {
    const { balance } = res.data

    partnerBalance.value = balance
  }
  preloader.value = false
}

// fetch()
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
              icon="tabler-cash"
              color="success"
            />
            Финансовые показатели
          </h6>
          <div>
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
                        icon="tabler-circle"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    ФОТ
                  </span>
                  <span class="font-weight-semibold">3 260 000 ₸</span>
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
                        icon="tabler-circle"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Офис
                  </span>
                  <span class="font-weight-semibold">570 000 ₸</span>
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
                        icon="tabler-circle"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Сервера
                  </span>
                  <span class="font-weight-semibold">120 000 ₸</span>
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
                        icon="tabler-circle"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Прокси
                  </span>
                  <span class="font-weight-semibold">270 000 ₸</span>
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
                        icon="tabler-circle"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Орг. расходы
                  </span>
                  <span class="font-weight-semibold">56 000 ₸</span>
                </div>
              </VTimelineItem>
            </VTimeline>
          </div>
        </VCardText>
        <VDivider />
        <VCardText class="d-flex justify-space-between font-weight-semibold">
          <div>Чистая прибыль</div>
          <div class="d-flex gap-2">
            7 124 000 ₸
            <span class="d-flex align-center text-sm text-success">
              <VIcon
                icon="tabler-chevron-up"
                size="18"
                class="me-1"
              />
              250.5%
            </span>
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
