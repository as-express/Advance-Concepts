<script lang="ts" setup>
import formatUtils from '@/plugins/format.utils'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const { formatNumber } = formatUtils()

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(true)

const partner = ref()

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('partner/get-info', {})
  if (requestStatus)
    partner.value = data

  isPreloader.value = false
}

fetch()

const resolveDay = (days: number) => {
  const titles = ['день', 'дня', 'дней']
  const cases = [2, 0, 1, 1, 1, 2]

  return `${titles[days % 100 > 4 && days % 100 < 20 ? 2 : cases[days % 10 < 5 ? days % 10 : 5]]}`
}
</script>

<template>
  <div v-if="!isPreloader">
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
                icon="tabler-home"
                color="warning"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Компания
          </span>
          <span class="font-weight-semibold">{{ partner.companyName }}</span>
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
          <div>
            <span class="font-weight-regular">
              Баланс
            </span>
          </div>
          <div>
            <span class="font-weight-semibold">{{ formatNumber(partner.balance) }} ₸</span>
          </div>
        </div>
      </VTimelineItem>
      <VTimelineItem
        v-if="!partner.isTestPeriod && !partner.isSpecial"
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-tag"
                color="info"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Месячная стоимость
          </span>
          <div
            v-if="partner.pricePerMonth > 0"
            class="d-flex gap-1"
          >
            {{ formatNumber(partner.pricePerMonth) }} ₸ / мес.
          </div>
          <div
            v-else
          >
            0 ₸
          </div>
        </div>
      </VTimelineItem>
      <VTimelineItem
        v-if="!partner.isTestPeriod && !partner.isSpecial"
        size="x-small"
        fill-dot
      >
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon
                size="16"
                icon="tabler-receipt"
                color="secondary"
              />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            Сумма списания
          </span>
          <div
            class="d-flex gap-1"
          >
            {{ formatNumber(partner.pricePerDay) }} ₸ / день
          </div>
        </div>
      </VTimelineItem>
    </VTimeline>
    <VDivider
      class="mt-5 mb-5 ml-n6 mr-n6"
    />
    <div
      v-if="partner.isSpecial"
      class="text-info text-sm"
    >
      Вы особенный партнер 😎<br>
      Полностью бесплатно на все и без срока!
    </div>
    <div
      v-else-if="partner.isTestPeriod"
      class="text-sm d-flex gap-1 flex-column"
    >
      <div
        :class="`text-${partner.isPaid ? 'success' : 'error'}`"
      >
        У Вас {{ partner.isPaid ? 'активен' : 'закончился' }} тестовый период!
      </div>
      <div class="text-secondary d-flex gap-1">
        Который {{ partner.isPaid ? 'закончится' : 'закончился' }} <DateFormat :date="partner.withdrawalDate" />
      </div>
    </div>
    <div
      v-else-if="!partner.isPaid"
      class="text-sm text-error font-weight-bold"
    >
      <div>
        Недостаточно средств на балансе, сервис отключен.
      </div>
      <div class="mt-1">
        Пополните баланс, чтобы не терять прибыль.
      </div>
    </div>
    <div
      v-else-if="partner.pricePerMonth > 0"
      class="text-sm"
    >
      <div
        v-if="partner.reserveDays > 3"
        class="text-success"
      >
        Кабинет активен - баланса хватит на {{ partner.reserveDays }} {{ resolveDay(partner.reserveDays) }}.
      </div>
      <div v-else-if="partner.reserveDays > 0">
        <span class="text-success">Кабинет активен</span>
        <div class="mt-1 text-warning">
          Внимание, баланса хватит на {{ partner.reserveDays }} {{ resolveDay(partner.reserveDays) }}.
        </div>
      </div>
      <div v-else>
        <span class="text-success">Кабинет активен</span>
        <div class="mt-1 text-error">
          Пополните баланс, завтра платные услуги отключатся.
        </div>
      </div>
    </div>
    <div
      v-else
      class="text-secondary text-sm pt-1"
    >
      Вы не используете платные услуги
    </div>
  </div>
  <div
    v-else
    class="pa-8"
  >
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
