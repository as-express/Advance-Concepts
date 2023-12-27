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
              icon="tabler-cards"
              color="success"
            />
            Показатели аналитики товаров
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
                    Всего товаров
                  </span>
                  <span class="font-weight-semibold">3 568 000</span>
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
                    Товары в очереди
                  </span>
                  <span class="font-weight-semibold">782</span>
                </div>
              </VTimelineItem>
            </VTimeline>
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
