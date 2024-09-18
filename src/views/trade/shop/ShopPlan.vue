<script lang="ts" setup>
import ShopPlanModal from '@/views/trade/shop/ShopPlanModal.vue'
import ShopCitiesModal from '@/views/trade/shop/ShopCitiesModal.vue'
import ShopCityPointsModal from '@/views/trade/shop/ShopCityPointsModal.vue'
import ShopSpeedModal from '@/views/trade/shop/ShopSpeedModal.vue'
import formatUtils from '@/shared/format.utils'
import ApiKeyModal from '@/views/trade/shop/ApiKeyModal.vue'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Emit {
  (e: 'update'): void
}

const { formatNumber } = formatUtils()

interface Props {
  shop: {
    id: number
    tariffName: string
    tariffPrice: number
    tariffId: number
    discountValue: number
    discountType: string
    discountPrice: number
    productBotEnabledCount: number
    productBotLimit: number
    cityQuantity: number
    cityPaidQuantity: number
    queueTariffName: string
    queueTariffId: number
    isKaspiReviewsOn: boolean
    isOrdersFunctionOn: boolean
  }
}
const isCitiesDialogOpen = ref(false)
const isShopPlanDialogOpen = ref(false)
const isCityPointsDialogOpen = ref(false)
const isShopSpeedDialogOpen = ref(false)
const selectedShopName = ref('')
const isApikeyDialogVisible = ref(false)

const selectEntity = (id: number, type: string, shopName: string = '') => {
  selectedShopName.value = shopName

  if (type === 'citiesModal') isCitiesDialogOpen.value = true
  else if (type === 'shopPlanModal') isShopPlanDialogOpen.value = true
  else if (type === 'cityPointsModal') isCityPointsDialogOpen.value = true
  else if (type === 'shopSpeedModal') isShopSpeedDialogOpen.value = true
  else if (type === 'shopApiModal') isApikeyDialogVisible.value = true
}

const update = () => {
  emit('update')
}

const resolveDiscountType = (type: string) => {
  if (type === 'PERCENT') return '%'

  return '₸'
}
</script>

<template>
  <div>
    <VTimeline
      align="start"
      justify="center"
      truncate-line="both"
      density="compact"
    >
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-tag" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.current-shop-price') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular"> Тариф </span>
          <div>
            <span v-if="props.shop.tariffName" class="pr-1">
              {{ props.shop.tariffName }}
            </span>
            <span v-else class="pr-1">
              {{ $t('pages.shop.without-tarrif') }}
            </span>
            <span
              class="text-caption text-link"
              @click="selectEntity(props.shop.id, 'shopPlanModal')"
            >
              ({{ $t('pages.words.exchange') }})</span
            >
          </div>
        </div>
      </VTimelineItem>
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-run" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.bot-speed') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.shop.bot-speed') }}
          </span>
          <div>
            <span v-if="props.shop.queueTariffName" class="pr-1">
              {{ props.shop.queueTariffName }}
            </span>
            <span v-else class="pr-1"> Standard </span>
            <span
              class="text-caption text-link"
              @click="selectEntity(props.shop.id, 'shopSpeedModal')"
            >
              ({{ $t('pages.words.exchange') }})</span
            >
          </div>
        </div>
      </VTimelineItem>
      <!-- dont uncomment please, ask Tokesh before uncomment -->
      <!-- <VTimelineItem v-if="props.shop.discountPrice" size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-discount" color="secondary" />
            </VAvatar>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.words.discount') }}
          </span>
          <div>
            {{ formatNumber(props.shop.discountValue) }}
            {{ resolveDiscountType(props.shop.discountType) }}
          </div>
        </div>
      </VTimelineItem> -->
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-cash" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.current-shop-price') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{
              props.shop.discountPrice
                ? $t('pages.shop.price-with-discount')
                : $t('pages.words.price')
            }}
          </span>
          <div>
            <span v-if="props.shop.discountPrice">
              {{ formatNumber(props.shop.discountPrice) }} ₸
            </span>
            <span v-else> {{ formatNumber(props.shop.tariffPrice) }} ₸ </span>
          </div>
        </div>
      </VTimelineItem>
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-cards" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.limit-products-by-tariff') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.shop.products-with-bot') }}
          </span>
          {{ props.shop.productBotEnabledCount }} из
          {{ !props.shop?.productBotLimit ? '∞' : props.shop.productBotLimit }}
        </div>
      </VTimelineItem>
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-map-pin" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.bot-works-only-buyed-cities-tooltip') }}<br />
              {{ $t('pages.shop.bot-works-only-buyed-cities-tooltip-1') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.shop.buyed-cities') }}
          </span>
          <div v-if="props.shop.cityQuantity">
            {{ props.shop.cityPaidQuantity }} из {{ props.shop.cityQuantity }}
            <a
              class="text-link text-caption"
              @click="selectEntity(props.shop.id, 'citiesModal')"
              >({{ $t('pages.common.open') }})</a
            >
          </div>
          <div v-else class="text-disabled">
            {{ $t('pages.words.missing') }}
          </div>
        </div>
      </VTimelineItem>
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-box" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.kaspi-orders-tooltip') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.shop.kaspi-orders') }}
          </span>
          <span
            class="pointer"
            :class="shop.isOrdersFunctionOn ? 'text-success' : 'text-error'"
          >
            {{ shop.isOrdersFunctionOn ? 'Вкл' : 'Выкл' }}
            <a
              class="text-link text-caption"
              @click="
                selectEntity(props.shop.id, 'shopApiModal', props.shop.name)
              "
              >({{ $t('pages.common.add-api-key') }})</a
            >
          </span>
        </div>
      </VTimelineItem>
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-message" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.kaspi-reviews-tooltip') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.shop.kaspi-reviews') }}
          </span>
          <span
            class="pointer"
            :class="shop.isKaspiReviewsOn ? 'text-success' : 'text-error'"
          >
            {{ shop.isKaspiReviewsOn ? 'Вкл' : 'Выкл' }}
            <a
              class="text-link text-caption"
              @click="
                selectEntity(props.shop.id, 'shopApiModal', props.shop.name)
              "
              >({{ $t('pages.common.add-api-key') }})</a
            >
          </span>
        </div>
      </VTimelineItem>
      <VTimelineItem size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-presentation-analytics" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.sync-orders-tooltip') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.shop.sync-orders') }}
          </span>
          <span
            class="pointer"
            :class="shop.isSyncOrders ? 'text-success' : 'text-error'"
          >
            {{ shop.isSyncOrders ? 'Вкл' : 'Выкл' }}
            <a
              class="text-link text-caption"
              @click="
                selectEntity(props.shop.id, 'shopApiModal', props.shop.name)
              "
              >({{ $t('pages.common.add-api-key') }})</a
            >
          </span>
        </div>
      </VTimelineItem>
      <VTimelineItem v-if="1 === 2" size="x-small" fill-dot>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VAvatar size="x-small">
              <VIcon size="16" icon="tabler-square-dot" color="secondary" />
            </VAvatar>
            <VTooltip
              location="top"
              transition="scale-transition"
              activator="parent"
            >
              {{ $t('pages.shop.count-city-points') }}
            </VTooltip>
          </div>
        </template>

        <div class="d-flex justify-space-between text-subtitle-2">
          <span class="font-weight-regular">
            {{ $t('pages.shop.city-points') }}
          </span>
          <div v-if="props.shop.pointsQuantity">
            <a
              class="text-link"
              @click="selectEntity(props.shop.id, 'cityPointsModal')"
              >{{ props.shop.pointsQuantity }} шт</a
            >
          </div>
          <div v-else class="text-disabled">
            {{ $t('pages.words.missing') }}
          </div>
        </div>
      </VTimelineItem>
    </VTimeline>
    <ShopCitiesModal
      v-if="isCitiesDialogOpen"
      :id="props.shop.id"
      @close="isCitiesDialogOpen = false"
    />
    <ShopPlanModal
      v-if="isShopPlanDialogOpen"
      :id="props.shop.id"
      :tariff-id="props.shop.tariffId"
      type="partner"
      @close="isShopPlanDialogOpen = false"
      @update="update"
    />
    <ShopCityPointsModal
      v-if="isCityPointsDialogOpen"
      :id="props.shop.id"
      @close="isCityPointsDialogOpen = false"
    />
    <ShopSpeedModal
      v-if="isShopSpeedDialogOpen"
      :id="$props.shop.id"
      :queueTariffId="props.shop.queueTariffId"
      type="partner"
      @close="isShopSpeedDialogOpen = false"
      @update="update"
    />
    <ApiKeyModal
      v-if="isApikeyDialogVisible"
      :shop-name="selectedShopName"
      :shop-id="props.shop.id"
      :api-token="props.shop.apiToken"
      @close="isApikeyDialogVisible = false"
      @update="update"
    />
  </div>
</template>

<style scoped>
.pointer:hover {
  transition: 0.4s;
  cursor: pointer;
}
</style>
