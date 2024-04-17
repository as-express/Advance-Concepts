<script lang="ts" setup>
import formatUtils from '@/shared/format.utils'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { getUserData } from '@/app/router/utils'

import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import PayBoxInitModal from '@/views/components/partner/PayBoxInitModal.vue'

const { formatNumber } = formatUtils()

const { sendGet } = senderRequest()
const userData = getUserData()
const isPreloader = ref(true)
const isPayDialogOpen = ref(false)

const partner = ref()

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('partner/get-info', {})
  )

  if (requestStatus) partner.value = data

  isPreloader.value = false
}

fetch()
const locale = localStorage.getItem('lang')

const resolveDay = (days: number) => {
  const titles = ['день', 'дня', 'дней']
  const cases = [2, 0, 1, 1, 1, 2]

  if (locale === 'ru') return `${titles[
    days % 100 > 4 && days % 100 < 20
      ? 2
      : cases[days % 10 < 5 ? days % 10 : 5]
    ]
    }`

  else return days <= 1 ? "measurements.day" : "measurements.days";
}


</script>

<template>
  <div v-if="!isPreloader">
    <VTimeline class="mt-4" align="start" justify="center" truncate-line="both" density="compact">
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-home" color="warning" />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.dashboard.info.company') }}
          </span>
          <span class="font-weight-semibold">{{ partner.companyName }}</span>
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
          <div>
            <span class="font-weight-regular">
              {{ $t('pages.dashboard.info.balance') }}
            </span>
          </div>
          <div>
            <span class="font-weight-semibold">
              {{ formatNumber(partner.balance) }} ₸
            </span>
          </div>
        </div>
      </VTimelineItem>
      <VTimelineItem v-if="!partner.isTestPeriod && !partner.isSpecial" size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-tag" color="info" />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.dashboard.info.monthly-withdrawal') }}
          </span>
          <div v-if="partner.pricePerMonth > 0" class="d-flex gap-1">
            {{ formatNumber(partner.pricePerMonth) }} ₸ / {{ $t("measurements.month") }}.
          </div>
          <div v-else>0 ₸</div>
        </div>
      </VTimelineItem>
      <VTimelineItem v-if="!partner.isTestPeriod && !partner.isSpecial" size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-receipt" color="secondary" />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.dashboard.info.daily-withdrawal') }}
          </span>
          <div class="d-flex gap-1">
            {{ formatNumber(partner.pricePerDay) }} ₸ / {{ $t("measurements.day") }}
          </div>
        </div>
      </VTimelineItem>
    </VTimeline>
    <VDivider class="mt-5 mb-5 ml-n6 mr-n6" />
    <div v-if="partner.isSpecial" class="text-info text-sm">
      Вы особенный партнер 😎<br />
      Полностью бесплатно на все и без срока!
    </div>
    <div v-else-if="partner.isTestPeriod" class="text-sm d-flex gap-1 flex-column">
      <div :class="`text-${partner.isPaid ? 'success' : 'error'}`">
        {{ partner.isPaid ? $t('pages.dashboard.info.trial-active') : $t('pages.dashboard.info.trial-expired') }}
      </div>
      <div class="text-secondary d-flex gap-1">
        {{ partner.isPaid ? $t('pages.dashboard.info.will-expire') : $t('pages.dashboard.info.expired') }}
        <DateFormat :date="partner.withdrawalDate" />
      </div>
    </div>
    <div v-else-if="!partner.isPaid" class="text-sm text-error font-weight-bold">
      <div>
        {{ $t('pages.dashboard.info.not-enough-balance-service-off') }}
      </div>
      <div class="mt-1">
        {{ $t('pages.dashboard.info.not-enough-balance-replinish') }}
      </div>
    </div>
    <div v-else-if="partner.pricePerMonth > 0" class="text-sm">
      <div v-if="partner.reserveDays > 3" class="text-success">
        {{ $t('pages.dashboard.info.remaining-balance-days') }}{{ partner.reserveDays }}
        {{ locale === 'ru' ? resolveDay(partner.reserveDays) : $t(resolveDay(partner.reserveDays)) }}.
      </div>
      <div v-else-if="partner.reserveDays > 0">
        <span class="text-success">Кабинет активен</span>
        <div class="mt-1 text-warning">
          {{ $t('pages.dashboard.info.active-remaining-balance-days') }} {{ partner.reserveDays }}
          {{ locale === 'ru' ? resolveDay(partner.reserveDays) : $t(resolveDay(partner.reserveDays)) }}.
        </div>
      </div>
      <div v-else>
        <span class="text-success">
          {{ $t('pages.dashboard.info.cabinet-is-active') }}
        </span>
        <div class="mt-1 text-error">
          {{ $t('pages.dashboard.info.warning-cabinet-will-be-suspended') }}
        </div>
      </div>
    </div>
    <div v-else class="text-secondary text-sm pt-1">
      {{ $t('pages.dashboard.info.not-using-paid-services') }}
    </div>
    <VBtn v-if="userData.id === 4" class="mt-2" @click="isPayDialogOpen = true">
      {{ $t('pages.dashboard.info.replinish-balance') }}
    </VBtn>
    <PayBoxInitModal v-if="isPayDialogOpen" :partner-id="userData.partnerId" @close="isPayDialogOpen = false" />
  </div>
  <div v-else class="pa-8">
    <PreloaderCircular />
  </div>
</template>

<style lang="scss" scoped>
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}

.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}
</style>
