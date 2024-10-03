<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import { CDN_URL } from '@/shared/consts'

const { formatNumber } = formatUtils()

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(true)

const stats = ref()

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('control/partner/manager/get-stats', {})
  if (requestStatus)
    stats.value = data.list

  isPreloader.value = false
}

fetch()

const resolvePlaceColor = (place: number) => {
  if (place === 1)
    return '#FFD700'

  if (place === 2)
    return 'text-standart-theme'

  if (place === 3)
    return '#CD7F32'

  if (place === 4)
    return 'secondary'
}
</script>

<template>
  <section>
    <VCard>
      <VCardText>
        <h6 class="text-lg text-no-wrap font-weight-semibold mb-4">
          Рейтинг менджеров DEMETRA
        </h6>
        <div
          v-if="!isPreloader"
          class="d-flex gap-2 flex-column"
        >
          <div
            v-for="(manager, key) in stats"
            :key="key"
          >
            <VDivider
              v-if="key !== 0"
              class="mt-3 mb-3"
            />
            <div class="d-flex align-start">
              <VIcon
                :icon="`tabler-hexagon-number-${key + 1}`"
                size="40"
                class="mr-2"
                :color="resolvePlaceColor(key + 1)"
              />
              <div class="d-flex align-center">
                <VAvatar
                  size="x-large"
                  class="mr-4"
                >
                  <VImg
                    :src="`${CDN_URL}${manager.avatar}`"
                    cover
                  />
                </VAvatar>
                <div>
                  <div class="d-flex gap-1 align-center">
                    <span class="font-weight-semibold">{{ manager.name }}</span>
                    ({{ manager.rating.toFixed(2) }})
                  </div>

                  <div class="d-flex gap-4 mt-1">
                    <div class="d-flex align-center gap-1 text-sm">
                      <VIcon
                        size="16"
                        color="secondary"
                        icon="tabler-list"
                      />
                      {{ manager.stats.total }}
                    </div>
                    <div class="d-flex align-center gap-1 text-sm">
                      <VIcon
                        size="16"
                        color="success"
                        icon="tabler-cash"
                      />
                      {{ manager.stats.paidQuantity }}
                    </div>
                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="error"
                        icon="tabler-cash-banknote-off"
                      />
                      {{ manager.stats.overdueQuantity }}
                    </div>
                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="warning"
                        icon="tabler-a-b"
                      />
                      {{ manager.stats.testQuantity }}
                    </div>
                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="error"
                        icon="tabler-a-b-off"
                      />
                      {{ manager.stats.overdueTestQuantity }}
                    </div>
                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="info"
                        icon="tabler-free-rights"
                      />
                      {{ manager.stats.freeQuantity }}
                    </div>

                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="info"
                        icon="tabler-status-change"
                      />
                      {{ manager.stats.paidConversion }}
                    </div>
                  </div>
                  <div class="d-flex gap-4 mt-2">
                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="secondary"
                        icon="tabler-candy"
                      />
                      {{ formatNumber(manager.stats.totalBalance) }} ₸
                    </div>
                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="secondary"
                        icon="tabler-coin"
                      />
                      {{ formatNumber(manager.stats.monthSum) }} ₸
                    </div>
                    <div class="d-flex align-center gap-2 text-sm">
                      <VIcon
                        size="16"
                        color="secondary"
                        icon="tabler-device-tablet-check"
                      />
                      {{ formatNumber(manager.stats.averageCheck) }} ₸
                    </div>
                  </div>
                  <div class="mt-2 text-sm text-secondary">
                    Потенциальный доход: {{ formatNumber(manager.stats.potentialIncome) }} ₸
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          v-else
          class="pa-6"
        >
          <PreloaderCircular />
        </div>
      </VCardText>
    </VCard>
  </section>
</template>
