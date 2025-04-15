<script setup lang="ts">
import type { Ref } from 'vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import shopNotFoundImage from '@/assets/images/illustrations/sitting-girl-with-laptop.png'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import ShopExternalAuthStatusError from '@/views/trade/shop/ShopExternalAuthStatusError.vue'
import { TABLE_MODULE } from '@/shared/table/consts'
import ShopPlan from '@/views/trade/shop/halyk/ShopPlan.vue'
import { API_URL } from '@/shared/consts'
import ShopFreezing from '@/views/trade/shop/ShopFreezing.vue'
import ShopBlocked from '@/views/trade/shop/ShopBlocked.vue'
import ShopIgnoreModal from '@/views/trade/shop/halyk/ShopIgnoreModal.vue'
import ShopPaymentModal from '@/views/trade/shop/halyk/ShopPaymentModal.vue'
import { HalykPaymentType } from '@/shared/halyk'

const isConfirmDeleteDialogOpen = ref(false)
const isShopIgnoreDialogOpen = ref(false)
const isShopPaymentDialogOpen = ref(false)
const paymentType = ref()
const installmentOrLoanPeriod = ref()

const preloader = ref(true)
const rows: Ref<any[]> = ref([])

const { sendGet, sendPost } = senderRequest()

const currentRouter = useRouter()
const currentRoute = useRoute()
const shopTypeId = currentRoute.params.type

const fetchRows = async () => {
  preloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('halyk/shop/get-list', { shopTypeId })
  )

  if (requestStatus) {
    const { list } = data
    if (list) rows.value = list
  }
  preloader.value = false
}

fetchRows()

const selectedId = ref(0)

const selectEntity = (id: number, event: string) => {
  selectedId.value = id
  if (event === 'shopIgnore') isShopIgnoreDialogOpen.value = true
  else if (event === 'shopPaymentType') isShopPaymentDialogOpen.value = true
}

const deleteEntity = (id: number) => {
  selectedId.value = id
  isConfirmDeleteDialogOpen.value = true
}

const deleteConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  const { requestStatus } = <RequestResult>await sendPost('halyk/shop/delete', {
    id: selectedId.value,
  })

  if (requestStatus) await fetchRows()
}

const getTypeTitle = () => {
  if (currentRoute.params.type === 'jmart') return 'JMart'

  return 'HALYK'
}

const changeExternalAuth = (id: number) => {
  return currentRouter.push({
    name: 'trade-shop-form-halyk-id',
    params: { id },
  })
}

const updateShopStatus = () => {
  localStorage.removeItem(
    `${TABLE_MODULE.HALYK_SHOP_PRODUCT}_HALYK_TABLE_PARAMS`,
  )
}

const updateState = async () => {
  await fetchRows()
}

const returnPaymentType = (
  paymentTypeVar: HalykPaymentType,
  installmentOrLoanPeriodVar: number,
) => {
  paymentType.value = paymentTypeVar
  installmentOrLoanPeriod.value = installmentOrLoanPeriodVar

  if (paymentTypeVar === HalykPaymentType.CART) return 'Карта или бонусы'
  else if (paymentTypeVar === HalykPaymentType.CREDIT)
    return `Кредит-${installmentOrLoanPeriodVar}`
  else if (paymentTypeVar === HalykPaymentType.LOAN)
    return `Рассрочка-${installmentOrLoanPeriodVar}`
}

const updateShopIgnoreCount = (count: number) => {
  const findIndex = rows.value.findIndex((row) => row.id === selectedId.value)

  rows.value[findIndex].ignoreShopCount += Number(count)
}

const updatePaymentType = (
  paymentTypeVar: HalykPaymentType,
  installmentOrLoanPeriod: number,
) => {
  const findIndex = rows.value.findIndex((row) => row.id === selectedId.value)

  rows.value[findIndex].paymentType = paymentTypeVar
  rows.value[findIndex].installmentOrLoanPeriod = installmentOrLoanPeriod
}
</script>

<template>
  <section v-if="!preloader">
    <div v-if="rows.length === 0" class="justify-center h-100 align-center">
      <div class="text-center mt-8">
        <div class="flex justify-center">
          <img :src="shopNotFoundImage" height="200" />
        </div>
        <h2 class="mt-2">
          {{ $t('pages.words.shops') }} {{ getTypeTitle() }}
          {{ $t('pages.words.does-not-exists') }}
        </h2>
        <h3>
          {{ $t('pages.shop.we-can-fix-it') }}
        </h3>
        <VBtn
          prepend-icon="tabler-plus"
          class="mt-6"
          variant="tonal"
          :to="{ name: 'trade-shop-form-halyk-id', params: { id: 'new' } }"
        >
          {{ $t('pages.shop.add-shop') }}
        </VBtn>
      </div>
    </div>
    <VRow v-else>
      <VCol cols="12">
        <VCard>
          <!-- 👉 Filters -->
          <div class="d-flex flex-wrap gap-4 pa-3 align-center">
            <div class="v-card-title">Магазины {{ getTypeTitle() }}</div>
            <VSpacer />
            <VBtn
              v-if="1 == 3"
              icon="tabler-flag-filled"
              variant="text"
              color="info"
              size="small"
            />
            <VBtn
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'trade-shop-form-halyk-id', params: { id: 'new' } }"
            >
              {{ $t('pages.common.add') }}
            </VBtn>
          </div>
        </VCard>
      </VCol>
      <VCol v-for="row in rows" :key="row.id" cols="12" md="12">
        <VCard>
          <VCardText class="border-b">
            <div class="d-flex justify-space-between align-center">
              <div class="d-flex align-center">
                <TableAvatar :size="50" :img="row.logo" icon="building-store" />
                <div>
                  <div class="d-flex align-center">
                    <a
                      :href="`https://halykmarket.kz/merchant/${row.uniqueId}`"
                      target="_blank"
                      class="text-link font-weight-semibold"
                    >
                      {{ row.name }}
                    </a>
                  </div>

                  <div class="d-flex gap-2 mt-1 text-sm">
                    <div>ID: {{ row.id }}</div>
                    <span v-if="row.isUseXml">/</span>
                    <a
                      v-if="row.isUseXml"
                      :href="`${API_URL}/shop/xml/get-xml/${row.id}/${row.uniqueId}`"
                      target="_blank"
                      class="text-primary"
                    >
                      {{ $t('pages.common.link') }}
                      XML</a
                    >
                  </div>
                </div>
              </div>
              <div>
                <VBtn
                  icon
                  size="x-small"
                  variant="plain"
                  color="default"
                  :to="{
                    name: 'trade-shop-form-halyk-id',
                    params: { id: row.id },
                  }"
                >
                  <VIcon size="22" icon="tabler-pencil" />
                </VBtn>
                <VBtn
                  icon
                  size="x-small"
                  variant="plain"
                  color="default"
                  @click="deleteEntity(row.id)"
                >
                  <VIcon size="22" icon="tabler-trash" />
                </VBtn>
              </div>
            </div>
          </VCardText>

          <div class="position-relative">
            <ShopFreezing
              v-if="row.planFreezing"
              :id="row.id"
              @update="fetchRows"
            />
            <ShopBlocked v-else-if="row.isBlocked" />
            <ShopExternalAuthStatusError
              v-else-if="!row.isExternalAuthStatus"
              :auth-type="row.authType"
              @change="changeExternalAuth(row.id)"
            />
            <div class="d-flex flex-wrap">
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    {{ $t('pages.words.information') }}
                  </div>
                  <p class="text-sm pt-1 text-warning">
                    {{ $t('pages.ui.tooltip-title') }}
                  </p>
                  <VTimeline
                    align="start"
                    justify="center"
                    truncate-line="both"
                    density="compact"
                  >
                    <VTimelineItem v-if="row.isUseXml" size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-hourglass-high"
                              color="secondary"
                            />
                          </VAvatar>
                        </div>
                      </template>
                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.words.pre-order') }}
                        </span>
                        <StatusBoolean
                          :status="row.isAllowedPreOrder"
                          :enabled-text="$t('pages.shop.allowed-kaspi')"
                          variant="text"
                        />
                      </div>
                    </VTimelineItem>
                    <!-- <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-package-export"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.key-partner-fixed') }}
                            <br />
                            {{ $t('pages.shop.if-key-partner-give-price') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.delivery-price') }}
                        </span>
                        <InputEditable
                          v-model:value="row.intercityDeliveryPrice"
                          append=" ₸"
                          format="number"
                          field="intercityDeliveryPrice"
                          api="shop/update-option"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                        />
                      </div>
                    </VTimelineItem> -->
                    <!-- <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-percentage"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.margin-percent-tooltip') }}<br />
                            {{ $t('pages.shop.margin-percent-tooltip-2') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.margin-minus-percent') }}
                        </span>
                        <InputEditable
                          v-model:value="row.minusPercentMargin"
                          append=" %"
                          format="number"
                          field="minusPercentMargin"
                          api="shop/update-option"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-plus-minus"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.kaspi-delivery-tooltip') }} <br />
                            {{ $t('pages.shop.kaspi-delivery-tooltip-2') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.margin-for-delivery') }}<br />
                        </span>
                        <SwitchEditable
                          v-model:value="row.isUseMarginDelivery"
                          api="shop/update-option"
                          field="isUseMarginDelivery"
                          :payload="{ id: row.id }"
                          type="switch"
                        />
                      </div>
                    </VTimelineItem> -->
                    <!-- <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-discount-2"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{
                              $t(
                                'pages.shop.key-partner-commission-discount-tooltip',
                              )
                            }}
                            <br />
                            {{
                              $t(
                                'pages.shop.key-partner-commission-discount-tooltip-2',
                              )
                            }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.discount-commission') }}
                        </span>
                        <InputEditable
                          v-model:value="row.discountCommission"
                          append=" %"
                          format="number"
                          field="discountCommission"
                          api="shop/update-option"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                        />
                      </div>
                    </VTimelineItem> -->
                    <!-- <VTimelineItem
                      v-if="row.isExternalParseOn"
                      size="x-small"
                      fill-dot
                    >
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-plus"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{
                              $t(
                                'pages.shop.key-partner-commission-discount-tooltip',
                              )
                            }}
                            <br />
                            {{
                              $t(
                                'pages.shop.key-partner-commission-discount-tooltip-2',
                              )
                            }}
                          </VTooltip>
                        </div>
                      </template>
                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Надбавка над закуп. ценой
                        </span>
                        <InputEditable
                          v-model:value="row.margin"
                          append=" %"
                          format="number"
                          field="margin"
                          api="shop/update-field"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                        />
                      </div>
                    </VTimelineItem> -->
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-percentage"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.margin-percent-tooltip') }}<br />
                            {{ $t('pages.shop.margin-percent-tooltip-2') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.margin-minus-percent') }}
                        </span>
                        <InputEditable
                          v-model:value="row.minusPercentMargin"
                          append=" %"
                          format="number"
                          field="minusPercentMargin"
                          api="halyk/shop/update-option"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-plus-minus"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.kaspi-delivery-tooltip') }} <br />
                            {{ $t('pages.shop.kaspi-delivery-tooltip-2') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.margin-for-delivery') }}<br />
                        </span>
                        <SwitchEditable
                          v-model:value="row.isUseMarginDelivery"
                          api="halyk/shop/update-option"
                          field="isUseMarginDelivery"
                          :payload="{ id: row.id }"
                          type="switch"
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-calendar"
                              color="secondary"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.common.added') }}
                        </span>
                        <DateFormat disabled-time-ago :date="row.createdDate" />
                      </div>
                    </VTimelineItem>
                    <!-- <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-arrows-transfer-up"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.preorder-tooltip') }}<br />
                            {{ $t('pages.shop.preorder-tooltip-1') }}<br />
                            {{ $t('pages.shop.preorder-tooltip-2') }}<br />
                            {{ $t('pages.shop.preorder-tooltip-3') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.xml-exchange') }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isUseXml"
                          api="shop/update-option"
                          field="isUseXml"
                          additional-message="Если вы не знаете как работает эта функция, свяжитесь с менеджером"
                          additional-message-cancel="Если вы не знаете как работает эта функция, свяжитесь с менеджером"
                          confirmation-message="Вы уверены что хотите включить XML?"
                          confirmation-message-cancel="Вы уверены что хотите отключить XML?"
                          :payload="{ id: row.id }"
                          type="switch-confirm"
                          @update:state="updateState"
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem v-if="row.isUseXml" size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-arrows-transfer-up"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.preorder-tooltip') }}<br />
                            {{ $t('pages.shop.preorder-tooltip-1') }}<br />
                            {{ $t('pages.shop.preorder-tooltip-2') }}<br />
                            {{ $t('pages.shop.preorder-tooltip-3') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.xml-exchange-15') }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isUseXml15"
                          api="shop/update-option"
                          field="isUseXml15"
                          :payload="{ id: row.id }"
                          type="switch"
                        />
                      </div>
                    </VTimelineItem> -->
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-check"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <!--TODO Нужно чтобы это предложение переходил на вторую строку,а не длинным как в одной строке-->
                            <span class="font-weight-regular">
                              {{ $t('pages.shop.use-timely') }}
                            </span>
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{
                            row.isActive
                              ? $t('pages.common.active')
                              : $t('pages.words.not-active')
                          }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isActive"
                          api="halyk/shop/update-option"
                          field="status"
                          :payload="{ id: row.id }"
                          type="switch"
                          @update="updateShopStatus"
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-send"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              {{ $t('pages.shop.fast-update-offer-tooltip') }}
                            </span>
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.fast-update-offer') }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isFastSending"
                          api="halyk/shop/update-option"
                          field="isFastSending"
                          :payload="{ id: row.id }"
                          type="switch"
                        />
                      </div>
                    </VTimelineItem>
                  </VTimeline>
                </VCardText>
              </div>
              <VDivider vertical />
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    {{ $t('pages.shop.bot-settings') }}
                  </div>
                  <p class="text-sm pt-1 text-error">
                    {{
                      !$can('HalykShopBot', 'HalykShop')
                        ? $t('pages.shop.dont-have-access-bot-settings')
                        : '&nbsp;'
                    }}
                  </p>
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
                            <VIcon
                              size="16"
                              icon="tabler-building-community"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.inactive-city-tooltip') }}<br />
                            {{ $t('pages.shop.inactive-city-tooltip-1') }}
                          </VTooltip>
                        </div>
                      </template>
                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.words.main-city') }}
                        </span>
                        <span>{{ row.mainCityName }}</span>
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-arrow-down"
                              color="error"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.bot-will-lower-price-tooltip') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.autolower-price') }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isBotDown"
                          api="halyk/shop/update-option"
                          field="isBotDown"
                          :payload="{ id: row.id }"
                          type="switch"
                          :disabled="!$can('HalykShopBot', 'HalykShop')"
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-arrow-up"
                              color="success"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.bot-will-up-price-tooltip') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.autoup-price') }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isBotUp"
                          api="/halyk/shop/update-option"
                          field="isBotUp"
                          :payload="{ id: row.id }"
                          type="switch"
                          :disabled="!$can('HalykShopBot', 'HalykShop')"
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-current-location"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.first-price-tooltip') }}<br />
                            {{ $t('pages.shop.first-price-tooltip-1') }}<br />
                            {{ $t('pages.shop.first-price-tooltip-2') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.till-min-price') }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isPushToMinPrice"
                          api="halyk/shop/update-option"
                          field="isPushToMinPrice"
                          :payload="{ id: row.id }"
                          type="switch"
                          :disabled="!$can('HalykShopBot', 'HalykShop')"
                        />
                      </div>
                    </VTimelineItem>
                    <VTimelineItem
                      v-if="!row.adaptiveStep"
                      size="x-small"
                      fill-dot
                    >
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-shoe"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.till-min-price-tooltip') }}<br />
                            {{ $t('pages.shop.till-min-price-tooltip-1') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.bot-step') }}
                        </span>
                        <InputEditable
                          v-model:value="row.botStep"
                          append=" ₸"
                          field="botStep"
                          format="number"
                          api="halyk/shop/update-option"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                          :disabled="!$can('HalykShopBot', 'HalykShop')"
                        />
                      </div>
                    </VTimelineItem>
                    <!-- <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-truck"
                              color="warning"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.intercity-delivery-tooltip')
                            }}<br />
                            {{ $t('pages.shop.intercity-delivery-tooltip-1') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.intercity-delivery') }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isIgnoreIntercityDelivery"
                          api="shop/update-option"
                          field="isIgnoreIntercityDelivery"
                          :payload="{ id: row.id }"
                          additional-message="Если вы не знаете как работает эта функция, свяжитесь с менеджером"
                          additional-message-cancel="Если вы не знаете как работает эта функция, свяжитесь с менеджером"
                          confirmation-message="Вы уверены что хотите включить функцию 'Не демпинговать межгород'?"
                          confirmation-message-cancel="Вы уверены что хотите отключить функцию 'Не демпинговать межгород'?"
                          type="switch-confirm"
                          :disabled="!$can('HalykShopBot', 'HalykShop')"
                        />
                      </div>
                    </VTimelineItem> -->
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-alert-hexagon-off"
                              color="error"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            <!-- Здесь добавила -->
                            {{ $t('pages.shop.use-id-shopcompet') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ $t('pages.shop.dont-outrun-shops') }}
                        </span>
                        <div>
                          <a
                            class="text-link"
                            @click="selectEntity(row.id, 'shopIgnore')"
                            >{{ row.ignoreShopCount }} шт</a
                          >
                        </div>
                      </div>
                    </VTimelineItem>
                    <VTimelineItem size="x-small" fill-dot>
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-building-bank"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            {{ $t('pages.shop.payment-type-tooltip') }}
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Настройка мониторинга
                        </span>
                        <div>
                          <a
                            class="text-link"
                            @click="selectEntity(row.id, 'shopPaymentType')"
                            >{{
                              returnPaymentType(
                                row.paymentType,
                                row.installmentOrLoanPeriod,
                              )
                            }}</a
                          >
                        </div>
                      </div> </VTimelineItem
                    >z
                  </VTimeline>
                </VCardText>
              </div>
              <VDivider vertical />
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    <!-- Добавила вот этот ключ -->
                    {{ $t('pages.shop.use-limits') }}
                  </div>
                  <p class="text-sm pt-1 text-warning">
                    {{ $t('pages.shop.automatic-withdrawal') }}
                  </p>
                  <ShopPlan :shop="row" @update="fetchRows" />
                </VCardText>
              </div>
            </div>
          </div>
          <!--
            <ShopMarginConfig :id="row.id" type="shop" :use-margin="row.useMargin" :margin="row.margin"
            :margin-type="row.marginType" />
          -->
        </VCard>
      </VCol>
    </VRow>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="$t('pages.shop.delete-shop-confirmation-title-halyk')"
      :additional-msg="$t('pages.shop.delete-shop-confirmation-body')"
      additional-color="error"
      @confirm="deleteConfirm"
    />
    <ShopIgnoreModal
      v-if="isShopIgnoreDialogOpen"
      :id="selectedId"
      @close="isShopIgnoreDialogOpen = false"
      @update="(count: number) => updateShopIgnoreCount(count)"
    />
    <ShopPaymentModal
      v-if="isShopPaymentDialogOpen"
      :id="selectedId"
      :paymentType="paymentType"
      :installmentOrLoanPeriod="installmentOrLoanPeriod"
      @close="isShopPaymentDialogOpen = false"
      @update="(paymentTypeVar: HalykPaymentType, installmentOrLoanPeriodVar: number) => updatePaymentType(paymentTypeVar, installmentOrLoanPeriodVar)"
    />
  </section>

  <div v-else class="text-center pa-10">
    <VProgressCircular indeterminate color="primary" />
  </div>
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

.shopBlur {
  filter: blur(7px);
}
</style>

<route lang="yaml">
meta:
  action: HalykShopForm
  subject: HalykShop
</route>
