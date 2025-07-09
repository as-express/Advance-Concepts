<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import { useAdminStore } from '@/shared/admin.store'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import { getUserData } from '@/app/router/utils'

const store = useAdminStore()
const { sendGet } = senderRequest()

const { formatNumber } = formatUtils()

const isPreloader = ref(true)

interface TURNOVER_TYPE {
  formattedMonth: string
  totalSum: number
}

const user = getUserData()

interface STATS_TYPE {
  total: number
  paidQuantity: number
  lowTariffQuantity: number
  highTariffQuantity: number
  testQuantity: number
  frozenQuantity: number
  freeQuantity: number
  overdueQuantity: number
  overdueTestQuantity: number
  failQuantity: number
  totalBalance: number
  monthSum: number
  averageCheck: number
  turnover: TURNOVER_TYPE[]
}

const stats = ref<STATS_TYPE>()

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('control/partner/get-stats', {})
  )

  if (requestStatus) {
    stats.value = data
    store.setSnapShotStatsData(data.snapShotStats)
  }
  console.log(store.snapShotStatsData.currentMonth) // REMOVE

  isPreloader.value = false
}

fetch()
</script>

<template>
  <VCard>
    <VRow no-gutters>
      <VCol cols="12" md="7">
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            Показатели DEMETRA
          </h6>
          <div v-if="!isPreloader">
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
                      <VIcon size="16" icon="tabler-list" color="secondary" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Всего партнеров </span>
                  <span class="font-weight-semibold text-secondary">{{
                    stats?.total
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-cash" color="success" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Оплачиваемые </span>
                  <span class="font-weight-semibold text-success"
                    >{{ stats?.paidQuantity }} ({{
                      stats?.lowTariffQuantity
                    }},{{ stats?.highTariffQuantity }})</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-cash" color="success" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Активные магазины </span>
                  <span class="font-weight-semibold text-success">{{
                    stats?.activeShopsNumber
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem
                v-if="user.role === 'SUPERADMIN'"
                size="x-small"
                fill-dot
              >
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-cash" color="success" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Товаров в активных магазинах
                  </span>
                  <span class="font-weight-semibold text-secondary">{{
                    formatNumber(stats?.totalActiveProducts)
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem
                v-if="user.role === 'SUPERADMIN'"
                size="x-small"
                fill-dot
              >
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-cash" color="success" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Товаров с ботом </span>
                  <span class="font-weight-semibold text-secondary">{{
                    formatNumber(stats?.totalActiveProductsWithBotEnabled)
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem
                v-if="user.role === 'SUPERADMIN'"
                size="x-small"
                fill-dot
              >
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-cash" color="success" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Лимитные тарифы </span>
                  <span class="font-weight-semibold text-secondary"
                    >{{
                      formatNumber(stats?.totalActiveProductsWithLimitedTariff)
                    }}
                    /
                    {{
                      formatNumber(stats?.sumLimitedTariffProductCount)
                    }}</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem
                v-if="user.role === 'SUPERADMIN'"
                size="x-small"
                fill-dot
              >
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-cash" color="success" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Безлимитные тарифы </span>
                  <span class="font-weight-semibold text-secondary"
                    >{{
                      formatNumber(
                        stats?.totalActiveProductsWithUnlimitedTariff,
                      )
                    }}
                    / {{ formatNumber(stats?.countUnlimitedTariffs) }}</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-snowflake" color="info" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Замороженные </span>
                  <span class="font-weight-semibold text-info">{{
                    stats?.frozenQuantity
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon
                        size="16"
                        icon="tabler-cash-banknote-off"
                        color="error"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Просроченные </span>
                  <span class="font-weight-semibold text-error">{{
                    stats?.overdueQuantity
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-a-b" color="warning" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Тестовые </span>
                  <span class="font-weight-semibold text-warning">{{
                    stats?.testQuantity
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-a-b-off" color="error" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Тест просроченные </span>
                  <span class="font-weight-semibold text-error">{{
                    stats?.overdueTestQuantity
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-free-rights" color="info" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Особенные </span>
                  <span class="font-weight-semibold text-info">{{
                    stats?.freeQuantity
                  }}</span>
                </div>
              </VTimelineItem>

              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon
                        size="16"
                        icon="tabler-status-change"
                        color="info"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular">
                    Конверсия тестовых к платным
                  </span>
                  <span class="font-weight-semibold text-info">{{
                    stats?.paidConversion
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon
                        size="16"
                        icon="tabler-compass-off"
                        color="secondary"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Отказы </span>
                  <span class="font-weight-semibold text-secondary">{{
                    stats?.failQuantity
                  }}</span>
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-candy" color="secondary" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> На балансе </span>
                  <span class="font-weight-semibold text-secondary"
                    >{{ formatNumber(stats?.totalBalance) }} ₸</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon size="16" icon="tabler-coin" color="secondary" />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Месячный заход ~ </span>
                  <span class="font-weight-semibold text-secondary"
                    >{{ formatNumber(stats?.monthSum) }} ₸</span
                  >
                </div>
              </VTimelineItem>
              <VTimelineItem size="x-small" fill-dot>
                <template #icon>
                  <div class="v-timeline-avatar-wrapper rounded-circle">
                    <VAvatar size="x-small">
                      <VIcon
                        size="16"
                        icon="tabler-device-tablet-check"
                        color="secondary"
                      />
                    </VAvatar>
                  </div>
                </template>

                <div class="d-flex justify-space-between text-subtitle-2">
                  <span class="font-weight-regular"> Средний чек ~ </span>
                  <span class="font-weight-semibold text-secondary"
                    >{{ formatNumber(stats?.averageCheck) }} ₸</span
                  >
                </div>
              </VTimelineItem>
            </VTimeline>
          </div>
          <div v-else class="pa-6">
            <PreloaderCircular />
          </div>
        </VCardText>
      </VCol>
      <VCol cols="12" md="5">
        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-center gap-4 flex-column h-100"
        >
          <div>
            <h6
              class="text-lg text-no-wrap d-flex align-center gap-2 font-weight-semibold"
            >
              Оборот {{ stats?.turnover[0]?.formattedMonth }}
              <span
                v-if="1 == 2"
                class="d-flex align-center text-sm text-success"
              >
                <VIcon icon="tabler-chevron-up" size="18" class="me-1" />
                250.5%
              </span>
            </h6>
            <div class="mt-3 d-flex align-center gap-2">
              <span class="text-h6 text-success"
                >{{ formatNumber(stats?.turnover[0].totalSum) }} ₸</span
              >
              <span class="d-flex align-center text-success" />
            </div>
          </div>
          <div class="text-sm text-secondary">
            {{ stats?.turnover[1].formattedMonth }}:<br />{{
              formatNumber(stats?.turnover[1].totalSum)
            }}
            ₸
          </div>
          <div class="text-sm text-secondary">
            {{ stats?.turnover[2].formattedMonth }}:<br />{{
              formatNumber(stats?.turnover[2].totalSum)
            }}
            ₸
          </div>
        </VCardText>
      </VCol>
      <VDivider />
      <VCol cols="12" md="12">
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">Наша миссия</h6>
          <p class="mb-0 mt-1">
            Дать полнофункциональное решение в сфере онлайн продаж.
          </p>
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
