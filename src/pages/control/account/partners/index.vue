<script setup lang="ts">
import debounce from 'lodash.debounce'

import TableAvatar from '@/views/components/table/TableAvatar.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import ConfirmationDialogWithLoader from '@/views/components/ConfirmationDialogWithLoader.vue'
import SyncOfferModal from '@/views/control/trade/shop/SyncOfferModal.vue'
import BatchChangeBotEnabled from '@/views/control/trade/shop/BatchChangeBotModal.vue'
import ShopDiscountModal from '@/views/control/trade/shop/ShopDiscountModal.vue'
import DiagnosticModal from '@/views/trade/shop/DiagnosticModal.vue'
import PartnerBalanceModal from '@/views/account/partner/PartnerBalanceModal.vue'
import PartnerCommentsModal from '@/views/account/partner/PartnerCommentsModal.vue'
import FormPartnerCommentDrawer from '@/views/account/partner/FormPartnerCommentDrawer.vue'
import PartnerChangeManagerModal from '@/views/account/partner/PartnerChangeManagerModal.vue'
import PartnerChangeSupportManagerModal from '@/views/account/partner/PartnerChangeSupportManagerModal.vue'
import ChangePartnerPaymentModal from '@/views/account/partner/ChangePaymentModal.vue'
import ShopQuantityModal from '@/views/trade/shop/ShopQuantityModal.vue'
import ShopSpeedModal from '@/views/trade/shop/ShopSpeedModal.vue'
import ShopPlanModal from '@/views/trade/shop/ShopPlanModal.vue'
import HalykShopSpeedModal from '@/views/trade/shop/halyk/ShopSpeedModal.vue'
import HalykShopPlanModal from '@/views/trade/shop/halyk/ShopPlanModal.vue'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import { TABLE_MODULE } from '@/shared/table/consts'
import type { RequestResult } from '@/shared/request'
import { addMultipleAccount, saveLoginData } from '@/shared/auth/service'
import { getUserData } from '@/app/router/utils'
import {
  getPaginationData,
  getTableParams,
  saveTableParams,
} from '@/shared/table/service'
import RefuseReason from '@/views/components/editable/RefuseReason.vue'
import ShopExternalXmlModal from '@/views/trade/product/components/ShopExternalXmlIntegration.vue'
import { useAbortController } from '@/composables/useAbortController'
import PaginationWithInput from '@/@core/components/PaginationWithInput.vue'

const emit = defineEmits<Emit>()

const { formatNumber, formatDate, formatPhone } = formatUtils()

const moduleName = TABLE_MODULE.PARTNER

interface PartnerRow {
  id: number
  company: string
  balance: number
  created: number
  isTestPeriodAnalytics: boolean
  isPaidAnalytics: boolean
  isUsedTestAnalytics: string
  inviter?: {
    name: string
  }
  manager?: {
    name: string
  }
  lastComment?: {
    text: string
    created: number
    user: {
      name: string
      avatar: string
    }
    partnerStatus?: {
      name: string
      color?: string
    }
  }
}

const isPreloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref<PartnerRow[]>([])
const selectedId = ref(0)
const queueTariffId = ref()
const tariffId = ref()

const apiToken = ref('')
const isKaspiReviewsOn = ref()
const isOrdersFunctionOn = ref()

const isPartnerCommentDialogOpen = ref(false)
const isSyncOfferDialogOpen = ref(false)
const isBatchChangeBotEnabledDialogOpen = ref(false)
const isConfirmAcceptDialogOpen = ref(false)
const isAcceptSupportManagerConfirmationDialog = ref(false)
const isFormCommentDrawerOpen = ref(false)
const isConfirmSignInDialogOpen = ref(false)
const isPartnerBalanceDialogOpen = ref(false)
const isPartnerChangeManagerDialogOpen = ref(false)
const isPartnerChangeSupportManagerDialogOpen = ref(false)
const isShopDiscountDialogOpen = ref(false)
const isShopSpeedDialogOpen = ref(false)
const isShopPlanDialogOpen = ref(false)
const isHalykShopSpeedDialogOpen = ref(false)
const isHalykShopPlanDialogOpen = ref(false)
const isConfirmRestartBot = ref(false)
const isConfirmRestartBotHalyk = ref(false)
const isConfirmRestartSync = ref(false)
const isConfirmRestartSyncHalyk = ref(false)
const selectedShopId = ref()
const selectedShop = ref()
const isChangePaymentDialogOpen = ref()
const isDeleteOldSkuOpen = ref(false)
const isDiagnosticPartnerDialogOpen = ref(false)
const isFullExportDialogVisible = ref(false)
const isCleanCacheDialogOpen = ref(false)
const isCleanCacheDialogOpenHalyk = ref(false)
const isDeleteWaitingMessagesDialogOpen = ref(false)
const isXmlIntegrationDialogOpen = ref(false)
const { handleNewRequest } = useAbortController('partnerSearch')

const selectedPartnerId = ref()

const dialogConfirmationWithPreloader = ref<InstanceType<
  typeof ConfirmationDialogWithLoader
> | null>(null)

const dialogConfirmationWithPreloaderHalykSync = ref<InstanceType<
  typeof ConfirmationDialogWithLoader
> | null>(null)

const dialogConfirmationWithPreloader1 = ref<InstanceType<
  typeof ConfirmationDialogWithLoader
> | null>(null)

const dialogConfirmationWithPreloaderHalyk = ref<InstanceType<
  typeof ConfirmationDialogWithLoader
> | null>(null)

const dialogConfirmationFullExportWithPreloader = ref<InstanceType<
  typeof ConfirmationDialogWithLoader
> | null>(null)

const dialogConfirmationCacheCleanWithPreloader = ref(
  <InstanceType<typeof ConfirmationDialogWithLoader> | null>null,
)

const dialogConfirmationCacheCleanWithPreloaderHalyk = ref(
  <InstanceType<typeof ConfirmationDialogWithLoader> | null>null,
)

const dialogConfirmationDeleteWaitingMessagesWithPreloader = ref(
  <InstanceType<typeof ConfirmationDialogWithLoader> | null>null,
)

const isShopQunatityDialogOpen = ref(false)
const isShowRefuseDialog = ref(false)
const isTurboPlusTestDialogOpen = ref(false)
const { sendGet, sendPost } = senderRequest()

const filters = {
  my: false,
  reviews: false,
  test: false,
  paid: false,
  free: false,
  lowBalance: false,
  withoutManager: false,
  overduePayment: false,
  disabled: false,
  analytics: false,
  freezed: false,
  testReviews: false,
  testAnalytics: false,
  halyk: false,
}

interface Emit {
  (e: 'update'): void
}
const tableParams = reactive(getTableParams(moduleName, filters))

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  isPreloader.value = true

  const signal = handleNewRequest()

  const { requestStatus, data } = <RequestResult>(
    await sendGet('control/partner/get-list', tableParams, 'default', signal)
  )

  if (requestStatus) {
    const { list, total, pages } = data

    rows.value = list
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
  }
  isPreloader.value = false
}

watchEffect(fetchRows)

const paginationData = computed(() => {
  return getPaginationData(
    rows.value.length,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    totalRows.value,
  )
})

const searchQuery = ref(tableParams.search)

const onSearch = debounce((e) => {
  tableParams.pagination.currentPage = 1
  tableParams.search = e.target.value
}, 500)

const clearSearch = () => {
  tableParams.pagination.currentPage = 1
  tableParams.search = ''
  fetchRows()
}

const openRefuse = (partnerId: number) => {
  selectedId.value = partnerId
  isShowRefuseDialog.value = true
}

const user = ref(getUserData())

const selectEntity = (
  id: number,
  type: string,
  queueTariffIdVar: number | null = null,
  tariffIdVar: number | null = null,
) => {
  selectedId.value = id
  queueTariffId.value = queueTariffIdVar
  tariffId.value = tariffIdVar

  if (type === 'openComments') isPartnerCommentDialogOpen.value = true
  else if (type === 'addComment') isFormCommentDrawerOpen.value = true
  else if (type === 'signInPartner') isConfirmSignInDialogOpen.value = true
  else if (type === 'balance') isPartnerBalanceDialogOpen.value = true
  else if (type === 'changeManager')
    isPartnerChangeManagerDialogOpen.value = true
  else if (type === 'changeSupportManager')
    isPartnerChangeSupportManagerDialogOpen.value = true
  else if (type === 'shopDiscount') isShopDiscountDialogOpen.value = true
  else if (type === 'syncOffer') isSyncOfferDialogOpen.value = true
  else if (type === 'changePayment') isChangePaymentDialogOpen.value = true
  else if (type === 'shopSpeedModal') isShopSpeedDialogOpen.value = true
  else if (type === 'shopPlanModal') isShopPlanDialogOpen.value = true
  else if (type === 'halykShopSpeedModal')
    isHalykShopSpeedDialogOpen.value = true
  else if (type === 'halykShopPlanModal') isHalykShopPlanDialogOpen.value = true
  else if (type === 'cleanCache') isCleanCacheDialogOpen.value = true
  else if (type === 'cleanCacheHalyk') isCleanCacheDialogOpenHalyk.value = true
  else if (type === 'deleteWaitingMessages')
    isDeleteWaitingMessagesDialogOpen.value = true
  else if (type === 'acceptSupportManager')
    isAcceptSupportManagerConfirmationDialog.value = true
  else isConfirmAcceptDialogOpen.value = true
}

const selectShopQuantiy = (
  shopId: number,
  type: string,
  apiTokenVar: string,
  isKaspiReviewsOnVar: boolean,
  isOrdersFunctionOnVar: boolean,
) => {
  selectedId.value = shopId
  apiToken.value = apiTokenVar
  isKaspiReviewsOn.value = isKaspiReviewsOnVar
  isOrdersFunctionOn.value = isOrdersFunctionOnVar

  if (type === 'shopQuantityModal') isShopQunatityDialogOpen.value = true
}

const notConfirmed = () => {
  selectedId.value = 0
}

const confirmStartFullExport = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('control/shop/product/full-export', {
      shopId: selectedId.value,
      selectedPartnerId: selectedPartnerId.value,
    })
  )

  if (dialogConfirmationFullExportWithPreloader.value)
    dialogConfirmationFullExportWithPreloader.value.triggerFinishConfirm()

  if (requestStatus) emit('update')
}

const confirmRestartBot = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/change-bot-status-all-products', {
      shopId: selectedShopId.value,
      isBotEnabled: true,
      reloadBot: true,
      isOnSale: true,
    })
  )

  if (dialogConfirmationWithPreloader1.value)
    dialogConfirmationWithPreloader1.value.triggerFinishConfirm()

  if (requestStatus) emit('update')
}

const confirmRestartBotHalyk = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/shop/product/change-bot-status-all-products', {
      shopId: selectedShopId.value,
      isBotEnabled: true,
      reloadBot: true,
      isOnSale: true,
    })
  )

  if (dialogConfirmationWithPreloaderHalyk.value)
    dialogConfirmationWithPreloaderHalyk.value.triggerFinishConfirm()

  if (requestStatus) emit('update')
}

const cleanCache = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('control/shop/clean-cache', {
      shopId: +selectedId.value,
    })
  )

  if (dialogConfirmationCacheCleanWithPreloader.value)
    dialogConfirmationCacheCleanWithPreloader.value.triggerFinishConfirm()

  if (requestStatus) emit('update')
}

const cleanCacheHalyk = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/control/shop/clean-cache', {
      shopId: +selectedId.value,
    })
  )

  if (dialogConfirmationCacheCleanWithPreloaderHalyk.value)
    dialogConfirmationCacheCleanWithPreloaderHalyk.value.triggerFinishConfirm()

  if (requestStatus) emit('update')
}

const deleteMessages = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('control/shop/delete-waiting-messages', {
      shopId: +selectedId.value,
    })
  )

  if (dialogConfirmationDeleteWaitingMessagesWithPreloader.value)
    dialogConfirmationDeleteWaitingMessagesWithPreloader.value.triggerFinishConfirm()

  if (requestStatus) emit('update')
}

const confirmRestartSync = async (confirm: boolean) => {
  if (!confirm) return

  await sendPost('control/shop/restart-sync', {
    shopId: selectedShopId.value,
  })

  if (dialogConfirmationWithPreloader.value)
    dialogConfirmationWithPreloader.value.triggerFinishConfirm()
}

const confirmRestartSyncHalyk = async (confirm: boolean) => {
  if (!confirm) return

  await sendPost('halyk/control/shop/restart-sync', {
    shopId: selectedShopId.value,
  })

  if (dialogConfirmationWithPreloaderHalykSync.value)
    dialogConfirmationWithPreloaderHalykSync.value.triggerFinishConfirm()
}

const acceptPartner = async (confirm: boolean) => {
  if (!confirm) return notConfirmed()

  const { requestStatus } = <RequestResult>(
    await sendPost('control/partner/manager/accept', {
      id: selectedId.value,
    })
  )

  if (requestStatus) await fetchRows()
}

const acceptSupportPartner = async (confirm: boolean) => {
  if (!confirm) return notConfirmed()

  const { requestStatus } = <RequestResult>(
    await sendPost('control/partner/manager/support-accept', {
      id: selectedId.value,
    })
  )

  if (requestStatus) await fetchRows()
}

const signInPartner = async (confirm: boolean) => {
  if (!confirm) return notConfirmed()

  localStorage.removeItem('SHOP_PRODUCT_TABLE_PARAMS')
  localStorage.removeItem('PRODUCT_ANALYTICS_TABLE_PARAMS')
  alert(0)
  const { requestStatus, data } = <RequestResult>(
    await sendPost('control/user/multiple-login', {
      userId: selectedId.value,
    })
  )

  if (requestStatus) {
    const { user } = data
    const { permissions } = user
    alert(1)
    addMultipleAccount()
    alert(2)
    saveLoginData(user, permissions)
    alert(3)
    setTimeout(() => {
      window.location.href = '/dashboard'
    }, 1000)
  }
}

const filterItems = [
  {
    name: 'Мои',
    value: 'my',
  },
  {
    name: 'Отзывник',
    value: 'reviews',
  },
  {
    name: 'Свободные',
    value: 'withoutManager',
  },
  {
    name: 'Пробный период',
    value: 'test',
  },
  {
    name: 'Особенные',
    value: 'free',
  },
  {
    name: 'Оплачены',
    value: 'paid',
  },
  {
    name: 'Замороженные',
    value: 'freezed',
  },
  {
    name: 'Низкий баланс',
    value: 'lowBalance',
  },
  {
    name: 'Просроченные',
    value: 'overduePayment',
  },
  {
    name: 'Отказ',
    value: 'disabled',
  },
  {
    name: 'Аналитика',
    value: 'analytics',
  },
  {
    name: 'Тестовые отзывы',
    value: 'testReviews',
  },
  {
    name: 'Тестовые аналитика',
    value: 'testAnalytics',
  },
  {
    name: 'Халык',
    value: 'halyk',
  },
]

const clickFilter = (value: string) => {
  tableParams.filter[value] = !tableParams.filter[value]
}

const updateDiscount = () => {
  isShopDiscountDialogOpen.value = false
  fetchRows()
}

const resolveColor = (status: boolean) => {
  if (status) return 'text-success'

  return 'text-error'
}

const triggerRestartBot = (shopId: number) => {
  isConfirmRestartBot.value = true

  selectedShopId.value = shopId
}

const triggerRestartBotHalyk = (shopId: number) => {
  isConfirmRestartBotHalyk.value = true

  selectedShopId.value = shopId
}

const triggerRestartSync = (shopId: number) => {
  isConfirmRestartSync.value = true

  selectedShopId.value = shopId
}

const triggerRestartSyncHalyk = (shopId: number) => {
  isConfirmRestartSyncHalyk.value = true

  selectedShopId.value = shopId
}

const triggerDeleteOldSku = (shopId: number) => {
  isDeleteOldSkuOpen.value = true

  selectedShopId.value = shopId
}

const triggerExternalXml = (shopId: number) => {
  isXmlIntegrationDialogOpen.value = true

  selectedShopId.value = shopId
}

const triggerHealthPartner = (shopId: number, shop: any) => {
  isDiagnosticPartnerDialogOpen.value = true
  selectedShopId.value = shopId
  selectedShop.value = shop
}

const resolveStatus = (
  isPaid: boolean,
  isTestPeriod: boolean,
  shops: any,
  isSpecial: boolean,
) => {
  if (isSpecial) return { text: 'ОСОБЕННЫЙ 😎', color: 'info' }

  if (isTestPeriod && isPaid) return { text: 'Тест активен', color: 'warning' }

  if (isTestPeriod && !isPaid)
    return { text: 'Тест завершился', color: 'error' }

  if (!shops?.length) return { text: 'Пустой', color: 'secondary' }

  if (isPaid) return { text: 'Оплачен', color: 'success' }

  return { text: 'Просрочен', color: 'error' }
}

const resolveTransaction = (isBonus: boolean) => {
  if (isBonus) return { text: 'Компенсация', color: 'error' }

  return { text: 'Оплата', color: 'success' }
}

const changeShopFreezeStatus = async (row, shop) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('shop/freeze', { id: shop.id, isFreezing: !shop.isFreezing })
  )

  if (requestStatus) {
    const rowIndex = rows.value.indexOf(row)
    const shopIndex = row.shops.indexOf(shop)

    if (rowIndex !== -1) {
      rows.value[rowIndex].shops.splice(shopIndex, 1, {
        ...shop,
        isFreezing: !shop.isFreezing,
      })
    }
  }
}

const halykChangeShopFreezeStatus = async (row, shop) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/control/shop/update-option', {
      id: shop.id,
      isFreezing: !shop.isFreezing,
    })
  )

  if (requestStatus) {
    const rowIndex = rows.value.indexOf(row)
    const shopIndex = row.shops.indexOf(shop)

    if (rowIndex !== -1) {
      rows.value[rowIndex].shops.splice(shopIndex, 1, {
        ...shop,
        isFreezing: !shop.isFreezing,
      })
    }
  }
}

const changeShopSyncStatus = async (row, shop) => {
  const { requestStatus } = <RequestResult>await sendPost('shop/disable-sync', {
    id: shop.id,
    isSyncOn: !shop.isSyncOn,
  })

  if (requestStatus) {
    const rowIndex = rows.value.indexOf(row)
    const shopIndex = row.shops.indexOf(shop)

    if (rowIndex !== -1) {
      rows.value[rowIndex].shops.splice(shopIndex, 1, {
        ...shop,
        isSyncOn: !shop.isSyncOn,
      })
    }
  }
}

const halykChangeShopSyncStatus = async (row, shop) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/control/shop/update-option', {
      id: shop.id,
      isSyncOn: !shop.isSyncOn,
    })
  )

  if (requestStatus) {
    const rowIndex = rows.value.indexOf(row)
    const shopIndex = row.shops.indexOf(shop)

    if (rowIndex !== -1) {
      rows.value[rowIndex].shops.splice(shopIndex, 1, {
        ...shop,
        isSyncOn: !shop.isSyncOn,
      })
    }
  }
}

const changeFullSync = async (row, shop) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('control/shop/update-option', {
      shopId: shop.id,
      isFullSyncOn: !shop.isFullSyncOn,
    })
  )

  if (requestStatus) {
    const rowIndex = rows.value.indexOf(row)
    const shopIndex = row.shops.indexOf(shop)

    if (rowIndex !== -1) {
      rows.value[rowIndex].shops.splice(shopIndex, 1, {
        ...shop,
        isFullSyncOn: !shop.isFullSyncOn,
      })
    }
  }
}

const openDialogTestPeriodTurboPlus = (shopId: number) => {
  selectedId.value = shopId
  isTurboPlusTestDialogOpen.value = true
}

const activateTestPeriodTurboPlus = async () => {
  const { requestStatus } = <RequestResult>(
    await sendPost('shop/activate-test-period-turbo-plus', {
      shopId: selectedId.value,
    })
  )
  if (requestStatus) await fetchRows()
}

const changeShopBigXml = async (shopId: number, isBigXml: boolean) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('shop/update-option', {
      field: 'isBigXml',
      id: shopId,
      isBigXml: !isBigXml,
    })
  )
  if (requestStatus) fetchRows()
}

const cancelRefuse = async (partnerId: number, rowIndex: number) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('control/partner/change-isrefused', {
      id: partnerId,
      value: false,
      refuseReason: 'activated',
    })
  )

  if (requestStatus) rows.value[rowIndex].isRefused = false
}

const deleteOldSku = async () => {
  const shopId = selectedShopId.value

  await sendPost('control/shop/delete-old-sku', {
    shopId,
  })
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Партнеры">
          <VDivider />
          <VCardText class="d-flex flex-wrap gap-4">
            <VResponsive min-width="250">
              <VTextField
                v-model="searchQuery"
                prepend-inner-icon="tabler-search"
                placeholder="Поиск"
                clearable
                @click:clear="clearSearch"
                @input="onSearch"
              />
            </VResponsive>
            <VSpacer />
            <VBtn
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{
                name: 'control-account-partners-form-id',
                params: { id: 'new' },
              }"
            >
              Добавить
            </VBtn>
          </VCardText>
          <VCardText class="d-flex flex-wrap gap-2">
            <VBtn
              v-for="(item, index) in filterItems"
              :key="index"
              size="x-small"
              variant="tonal"
              :color="tableParams.filter[item.value] ? `primary` : `secondary`"
              @click="clickFilter(item.value)"
            >
              {{ item.name }}
            </VBtn>
          </VCardText>
        </VCard>
      </VCol>
      <VCol v-if="!isPreloader" cols="12">
        <VRow>
          <VCol v-for="(row, index) in rows" :key="row.id" cols="12" md="12">
            <VCard>
              <VCardText class="border-b">
                <div
                  class="d-flex flex-column flex-md-row justify-space-between align-center"
                >
                  <div class="d-flex align-center">
                    <TableAvatar
                      :img="row.user.avatar"
                      rounded="true"
                      class="d-none d-sm-block"
                    />
                    <div class="d-flex flex-column">
                      <div class="font-weight-semibold">
                        <span class="text-standart-theme"
                          >#{{ row.id }} {{ row.companyName }}</span
                        >
                        -
                        <span
                          :class="`text-${
                            resolveStatus(
                              row.isPaid,
                              row.isTestPeriod,
                              row.shops,
                              row.isSpecial,
                            ).color
                          }`"
                          >{{
                            resolveStatus(
                              row.isPaid,
                              row.isTestPeriod,
                              row.shops,
                              row.isSpecial,
                            ).text
                          }}</span
                        >
                      </div>
                      <span class="text-sm text-secondary">{{
                        row.user.name
                      }}</span>
                      <div class="text-caption d-flex flex-wrap gap-1">
                        <a
                          class="text-link text-no-wrap"
                          :href="`tel:${row.user.phone}`"
                          >{{ formatPhone(row.user.phone) }}</a
                        >
                        <span>/</span>
                        <div>{{ row.user.email }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="d-flex mt-2 mt-md-0">
                    <VBtn
                      v-if="$can('PartnerEnter', 'Partner')"
                      icon
                      size="x-small"
                      color="default"
                      variant="plain"
                      @click="selectEntity(row.user.id, 'signInPartner')"
                    >
                      <VIcon size="20" icon="tabler-key" />
                    </VBtn>
                    <VBtn
                      icon
                      size="x-small"
                      variant="plain"
                      color="default"
                      :to="{
                        name: 'control-account-partners-form-id',
                        params: { id: row.id },
                      }"
                    >
                      <VIcon size="22" icon="tabler-pencil" />
                    </VBtn>
                  </div>
                </div>
              </VCardText>

              <div class="position-relative">
                <div class="d-flex flex-wrap">
                  <div class="shopConfig">
                    <VCardText>
                      <div class="font-weight-semibold pb-4">Информация</div>
                      <VTimeline
                        align="start"
                        justify="center"
                        truncate-line="both"
                        density="compact"
                      >
                        <VTimelineItem size="x-small" fill-dot>
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-user"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Менеджер по оплате
                            </span>
                            <div class="d-flex align-center gap-2">
                              <div v-if="row.manager">
                                {{ row.manager.name }}
                              </div>
                              <div
                                v-else-if="$can('PartnerAccept', 'Partner')"
                                class="text-link"
                                @click="selectEntity(row.id, 'accept')"
                              >
                                Принять
                              </div>
                              <div
                                v-else
                                :class="
                                  $can('PartnerAccept', 'Partner')
                                    ? 'text-success'
                                    : 'text-error'
                                "
                              >
                                {{
                                  $can('PartnerAccept', 'Partner')
                                    ? 'Свободен'
                                    : 'Отсутствует'
                                }}
                              </div>
                              <div
                                v-if="$can('PartnerChangeManager', 'Partner')"
                                class="text-link"
                                @click="selectEntity(row.id, 'changeManager')"
                              >
                                {{ row.manager ? 'Изменить' : 'Назначить' }}
                              </div>
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem size="x-small" fill-dot>
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-user"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Менеджер техподдержки
                            </span>
                            <div class="d-flex align-center gap-2">
                              <div v-if="row.supportManager">
                                {{ row.supportManager.name }}
                              </div>
                              <div
                                v-else-if="$can('PartnerAccept', 'Partner')"
                                class="text-link"
                                @click="
                                  selectEntity(row.id, 'acceptSupportManager')
                                "
                              >
                                Принять
                              </div>
                              <div
                                v-else
                                :class="
                                  $can('PartnerAccept', 'Partner')
                                    ? 'text-success'
                                    : 'text-error'
                                "
                              >
                                {{
                                  $can('PartnerAccept', 'Partner')
                                    ? 'Свободен'
                                    : 'Отсутствует'
                                }}
                              </div>
                              <div
                                v-if="$can('PartnerChangeManager', 'Partner')"
                                class="text-link"
                                @click="
                                  selectEntity(row.id, 'changeSupportManager')
                                "
                              >
                                {{
                                  row.supportManager ? 'Изменить' : 'Назначить'
                                }}
                              </div>
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem size="x-small" fill-dot>
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-cash"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular"> Баланс </span>
                            <div class="d-flex gap-1">
                              {{ formatNumber(row.balance) }} ₸
                              <div v-if="$can('PartnerBalance', 'Partner')">
                                (<a
                                  class="text-link"
                                  @click="selectEntity(row.id, 'balance')"
                                  >Пополнить</a
                                >)
                              </div>
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem size="x-small" fill-dot>
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-graph"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>
                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular"> Аналитика </span>
                            <div class="d-flex gap-1">
                              <div
                                v-if="row.isTestPeriodAnalytics"
                                class="text-info"
                              >
                                Тестовый период
                              </div>
                              <div
                                v-else-if="row.isPaidAnalytics"
                                class="text-success"
                              >
                                Да
                              </div>
                              <div
                                v-else-if="row.isUsedTestAnalytics"
                                class="text-warning"
                              >
                                Тест завершился
                              </div>

                              <div v-else class="text-error">Нет</div>
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          v-if="!row.test && !row.free"
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-tag"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Месячная стоимость
                            </span>
                            <div
                              class="d-flex justify-space-between text-subtitle-2 gap-1"
                            >
                              {{ formatNumber(row.pricePerMonth) }} ₸ / мес.
                              <div v-if="$can('PartnerBalance', 'Partner')">
                                (<a
                                  class="text-link"
                                  @click="selectEntity(row.id, 'changePayment')"
                                  >Изменить</a
                                >)
                              </div>
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          v-if="row.suggestionPrice"
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-tag"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular"
                              >Рекомендуется:</span
                            >
                            <div
                              class="d-flex justify-space-between text-subtitle-2 gap-1"
                              :class="{
                                'text-error':
                                  row.pricePerMonth !== row.suggestionPrice,
                              }"
                            >
                              {{ formatNumber(row.suggestionPrice) }} ₸ / мес.
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          v-if="!row.test && !row.free"
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-receipt"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Сумма списания
                            </span>
                            <div>
                              {{ formatNumber(row.pricePerDay) }} ₸ / день.
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          v-else-if="row.test"
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-a-b"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span
                              class="font-weight-regular"
                              :class="`text-${
                                row.planStatus ? 'info' : 'error'
                              }`"
                            >
                              {{
                                row.planStatus
                                  ? 'Тестовый до'
                                  : 'Тестовый завершился'
                              }}
                            </span>
                            <DateFormat
                              :class="`text-${
                                row.planStatus ? 'info' : 'error'
                              }`"
                              :date="row.testExpire"
                            />
                          </div>
                        </VTimelineItem>
                        <VTimelineItem v-if="!row.free" size="x-small" fill-dot>
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-clock"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Дата пополнения
                            </span>
                            <DateFormat
                              v-if="row.transactions.length"
                              :date="row.transactions[0].date"
                            />
                            <span v-else class="text-secondary"
                              >Не производилось</span
                            >
                          </div>
                        </VTimelineItem>
                        <VTimelineItem size="x-small" fill-dot>
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-calendar"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Регистрация
                            </span>
                            <DateFormat :date="row.created" />
                          </div>
                        </VTimelineItem>
                        <VTimelineItem size="x-small" fill-dot>
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-x"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular"> Отказ </span>
                            <span
                              v-if="row.isRefused"
                              class="text-error cursor"
                              @click="cancelRefuse(row.id, index)"
                              >Да</span
                            >
                            <span
                              v-else
                              class="text-success cursor"
                              @click="openRefuse(row.id)"
                              >Нет</span
                            >
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          v-if="row.isRefused"
                          size="x-small"
                          fill-dot
                        >
                          <template #icon>
                            <div
                              class="v-timeline-avatar-wrapper rounded-circle"
                            >
                              <VAvatar size="x-small">
                                <VIcon
                                  size="16"
                                  icon="tabler-notification"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Причина отказа
                            </span>
                            <span
                              v-if="row.refuseReason"
                              class="text-error cursor"
                              >{{ row.refuseReason }}</span
                            >
                            <span v-else class="text-error cursor"
                              >Не указана</span
                            >
                          </div>
                        </VTimelineItem>
                      </VTimeline>
                    </VCardText>
                  </div>
                  <VDivider class="d-none d-md-block" vertical />
                  <div class="shopConfig">
                    <VCardText>
                      <div class="font-weight-semibold pb-4">
                        Магазины
                        <span
                          :class="`text-${
                            row.shops.length > 0 ? 'secondary' : 'error'
                          }`"
                          >({{ row.shops.length }})</span
                        >
                      </div>
                      <div class="text-sm">
                        <div v-if="row.shops.length">
                          <div v-for="(shop, key) in row.shops" :key="key">
                            <VDivider v-if="key !== 0" class="mt-2 mb-3" />
                            <div class="text-standart-theme mb-2">
                              Маркетплейс:
                              <span
                                class="ml-2"
                                :class="
                                  shop.type === 'halyk'
                                    ? 'text-success'
                                    : 'text-error'
                                "
                                >{{
                                  shop.type === 'halyk' ? 'HALYK' : 'KASPI'
                                }}</span
                              >
                            </div>
                            <div v-if="shop.type !== 'halyk'">
                              <div class="text-standart-theme d-flex gap-2">
                                <div>#{{ shop.id }} {{ shop.name }}</div>
                                <div class="d-flex">
                                  /
                                  <button
                                    class="text-info ml-2"
                                    @click="changeShopFreezeStatus(row, shop)"
                                  >
                                    {{
                                      shop.isFreezing
                                        ? 'Заморожен 🥶'
                                        : 'Разморожен 😊'
                                    }}
                                  </button>
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                Дата добавления: {{ formatDate(shop.created) }}
                              </div>
                              <div
                                class="mt-1"
                                :class="`text-${
                                  shop.authType === 'email' ? 'info' : 'warning'
                                }`"
                              >
                                {{
                                  shop.authType === 'email'
                                    ? 'Эл. почта'
                                    : 'SMS'
                                }}
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  {{ shop.tariffName }}
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Цена: {{ formatNumber(shop.tariffPrice) }} ₸
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                Синхронизация:<button
                                  class="text-info ml-2"
                                  @click="changeShopSyncStatus(row, shop)"
                                >
                                  {{ shop.isSyncOn ? 'Включена' : 'Выключена' }}
                                </button>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                Полная синхронизация:<button
                                  class="text-info ml-2"
                                  @click="changeFullSync(row, shop)"
                                >
                                  {{
                                    shop.isFullSyncOn ? 'Включена' : 'Выключена'
                                  }}
                                </button>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                Большой XML:<button
                                  class="text-info ml-2"
                                  @click="
                                    changeShopBigXml(shop.id, shop.isBigXml)
                                  "
                                >
                                  {{ shop.isBigXml ? 'Да' : 'Нет' }}
                                </button>
                              </div>
                              <!-- <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="selectEntity(shop.id, 'syncOffer')"
                                  >Синхронизировать товар</a
                                >
                              </div> -->
                              <div
                                v-if="!shop.isUsedTestPeriodTurboPlus"
                                class="mt-1 d-flex gap-2 flex-wrap"
                              >
                                <a
                                  class="text-link"
                                  @click="
                                    openDialogTestPeriodTurboPlus(shop.id)
                                  "
                                  >Активировать TurboPlus test</a
                                >
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="triggerRestartBot(shop.id)"
                                  >Перезапустить бота</a
                                >
                              </div>

                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="triggerDeleteOldSku(shop.id)"
                                  >Удалить старые товары</a
                                >
                              </div>

                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="triggerExternalXml(shop.id)"
                                  >История загрузок стороннего XML</a
                                >
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="triggerHealthPartner(shop.id, shop)"
                                  >Диагностировать магазин</a
                                >
                              </div>

                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="
                                    () => {
                                      selectedId = shop.id
                                      isBatchChangeBotEnabledDialogOpen = true
                                    }
                                  "
                                  >Включить/Выключить бота на всех товарах</a
                                >
                              </div>

                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="triggerRestartSync(shop.id)"
                                  >Перезапустить синхронизацию</a
                                >
                              </div>
                              <!-- <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div
                                  v-if="shop.discountType"
                                  class="text-no-wrap text-warning"
                                >
                                  Скидка: {{ shop.discountValue
                                  }}{{
                                    shop.discountType === 'PERCENT' ? '%' : ' ₸'
                                  }}
                                </div>
                                <a
                                  class="text-link"
                                  @click="selectEntity(shop.id, 'shopDiscount')"
                                  >Настройка скидки</a
                                >
                              </div> -->
                              <!-- <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="
                                    selectEntityWithPartner(
                                      shop.id,
                                      'fullExport',
                                      row.id,
                                    )
                                  "
                                  >Полный экспорт</a
                                >
                              </div> -->
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="
                                    selectEntity(shop.id, 'cleanCache', row.id)
                                  "
                                  >Очистить кэш</a
                                >
                              </div>
                              <!-- <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="
                                    selectEntity(
                                      shop.id,
                                      'deleteWaitingMessages',
                                      row.id,
                                    )
                                  "
                                  >Удалить сообщения в очереди</a
                                >
                              </div> -->
                              <div class="mt-2 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Товары с ботом:
                                  {{ shop.productBotEnabledCount }} из
                                  {{
                                    shop.productBotLimit > 0
                                      ? shop.productBotLimit
                                      : '∞'
                                  }}
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  XML:
                                  <span
                                    :class="`text-${
                                      shop.isUseXml ? 'success' : 'secondary'
                                    }`"
                                    >{{ shop.isUseXml ? 'Вкл' : 'Выкл' }}</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex flex-wrap gap-2">
                                <div class="text-no-wrap">
                                  Города: {{ shop.cityCount }}
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Купленные: {{ shop.cityPaidCount }}
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Входит: {{ shop.cityFreeCount }}
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Понижение:
                                  <span :class="resolveColor(shop.isBotDown)">{{
                                    shop.isBotDown ? 'Вкл' : 'Выкл'
                                  }}</span>
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Повышение:
                                  <span :class="resolveColor(shop.isBotUp)">{{
                                    shop.isBotUp ? 'Вкл' : 'Выкл'
                                  }}</span>
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Добивание:
                                  <span
                                    :class="resolveColor(shop.isPushToMinPrice)"
                                    >{{
                                      shop.isPushToMinPrice ? 'Вкл' : 'Выкл'
                                    }}</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Шаг: {{ shop.botStep }} ₸
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Не демпинговать межгород:
                                  <span
                                    :class="
                                      resolveColor(
                                        shop.isIgnoreIntercityDelivery,
                                      )
                                    "
                                    >{{
                                      shop.isIgnoreIntercityDelivery
                                        ? 'Вкл'
                                        : 'Выкл'
                                    }}</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Тариф бота: {{ shop.queueTariffName }}
                                  <span
                                    class="text-caption text-link"
                                    @click="
                                      selectEntity(
                                        shop.id,
                                        'shopSpeedModal',
                                        shop.queueTariffId,
                                      )
                                    "
                                  >
                                    ({{ $t('pages.words.exchange') }})</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Тариф магазина: {{ shop.tariffName }}
                                  <span
                                    class="text-caption text-link"
                                    @click="
                                      selectEntity(
                                        shop.id,
                                        'shopPlanModal',
                                        shop.queueTariffId,
                                        shop.tariffId,
                                      )
                                    "
                                  >
                                    ({{ $t('pages.words.exchange') }})</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div
                                  class="text-no-wrap text-link"
                                  @click="
                                    selectShopQuantiy(
                                      shop.id,
                                      'shopQuantityModal',
                                      shop.apiToken,
                                      shop.isKaspiReviewsOn,
                                      shop.isOrdersFunctionOn,
                                    )
                                  "
                                >
                                  <!-- НУЖНО СДЕЛАТЬ МОДАЛКУ И АПИШКУ -->
                                  Контроль остатков/Отзывы KASPI
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2">
                                <div v-if="shop.isBlocked" class="text-error">
                                  Заблокирован KASPI
                                </div>
                                <div
                                  v-if="!shop.isExternalAuthStatus"
                                  class="text-warning"
                                >
                                  Некорректная авторизация
                                </div>
                              </div>
                            </div>
                            <!-- halyk part -->
                            <div v-else>
                              <div class="text-standart-theme d-flex gap-2">
                                <div>#{{ shop.id }} {{ shop.name }}</div>
                                <div class="d-flex">
                                  /
                                  <button
                                    class="text-info ml-2"
                                    @click="
                                      halykChangeShopFreezeStatus(
                                        shop.id,
                                        shop.isFreezing,
                                      )
                                    "
                                  >
                                    {{
                                      shop.isFreezing
                                        ? 'Заморожен 🥶'
                                        : 'Разморожен 😊'
                                    }}
                                  </button>
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                Дата добавления: {{ formatDate(shop.created) }}
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  {{ shop.tariffName }}
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Цена: {{ formatNumber(shop.tariffPrice) }} ₸
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                Синхронизация:<button
                                  class="text-info ml-2"
                                  @click="
                                    halykChangeShopSyncStatus(
                                      shop.id,
                                      shop.isSyncOn,
                                    )
                                  "
                                >
                                  {{ shop.isSyncOn ? 'Включена' : 'Выключена' }}
                                </button>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="triggerRestartBotHalyk(shop.id)"
                                  >Перезапустить бота</a
                                >
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="triggerRestartSyncHalyk(shop.id)"
                                  >Перезапустить синхронизацию</a
                                >
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <a
                                  class="text-link"
                                  @click="
                                    selectEntity(
                                      shop.id,
                                      'cleanCacheHalyk',
                                      row.id,
                                    )
                                  "
                                  >Очистить кэш</a
                                >
                              </div>
                              <div class="mt-2 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Товары с ботом:
                                  {{ shop.productBotEnabledCount }} из
                                  {{
                                    shop.productBotLimit > 0
                                      ? shop.productBotLimit
                                      : '∞'
                                  }}
                                </div>
                              </div>
                              <div class="mt-1 d-flex flex-wrap gap-2">
                                <div class="text-no-wrap">
                                  Города: {{ shop.cityCount }}
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Купленные: {{ shop.cityPaidCount }}
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Входит: {{ shop.cityFreeCount }}
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Понижение:
                                  <span :class="resolveColor(shop.isBotDown)">{{
                                    shop.isBotDown ? 'Вкл' : 'Выкл'
                                  }}</span>
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Повышение:
                                  <span :class="resolveColor(shop.isBotUp)">{{
                                    shop.isBotUp ? 'Вкл' : 'Выкл'
                                  }}</span>
                                </div>
                                <div>/</div>
                                <div class="text-no-wrap">
                                  Добивание:
                                  <span
                                    :class="resolveColor(shop.isPushToMinPrice)"
                                    >{{
                                      shop.isPushToMinPrice ? 'Вкл' : 'Выкл'
                                    }}</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Тариф бота: {{ shop.queueTariffName }}
                                  <span
                                    class="text-caption text-link"
                                    @click="
                                      selectEntity(
                                        shop.id,
                                        'halykShopSpeedModal',
                                        shop.queueTariffId,
                                      )
                                    "
                                  >
                                    ({{ $t('pages.words.exchange') }})</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2 flex-wrap">
                                <div class="text-no-wrap">
                                  Тариф магазина: {{ shop.tariffName }}
                                  <span
                                    class="text-caption text-link"
                                    @click="
                                      selectEntity(
                                        shop.id,
                                        'halykShopPlanModal',
                                        shop.queueTariffId,
                                        shop.tariffId,
                                      )
                                    "
                                  >
                                    ({{ $t('pages.words.exchange') }})</span
                                  >
                                </div>
                              </div>
                              <div class="mt-1 d-flex gap-2">
                                <div v-if="shop.isBlocked" class="text-error">
                                  Заблокирован HALYK
                                </div>
                                <div
                                  v-if="!shop.isExternalAuthStatus"
                                  class="text-warning"
                                >
                                  Некорректная авторизация
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div v-else>Магазины отсутствуют</div>
                      </div>
                    </VCardText>
                  </div>
                  <VDivider class="d-none d-md-block" vertical />
                  <div class="shopConfig">
                    <VCardText>
                      <div class="font-weight-semibold">Комментарий</div>
                      <div
                        class="mt-2 d-flex flex-column justify-space-between"
                      >
                        <div v-if="row.comment" class="text-sm">
                          <div class="d-flex align-center">
                            <TableAvatar :img="row.comment.user.avatar" />

                            <div>
                              <div class="d-flex align-center">
                                <span class="mr-1 text-sm">{{
                                  row.comment.user.name
                                }}</span>
                                <span class="text-disabled text-sm"
                                  >({{ formatDate(row.comment.created) }})</span
                                >
                              </div>
                              <div
                                class="font-weight-semibold text-wrap text-sm mt-1"
                              >
                                {{ row.comment.text }}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div class="text-sm d-flex gap-1 mt-3">
                          <a
                            v-if="row.comment"
                            class="text-link"
                            @click="selectEntity(row.id, 'openComments')"
                            >Смотреть все</a
                          >
                          <span v-if="row.comment">/</span>
                          <a
                            class="text-link"
                            @click="selectEntity(row.id, 'addComment')"
                            >Добавить</a
                          >
                        </div>
                      </div>
                      <div v-if="!row.free">
                        <div class="mt-4 mb-2 font-weight-semibold">
                          Пополнения баланса
                        </div>
                        <div class="text-sm">
                          <div v-if="row.transactions.length">
                            <div
                              v-for="(
                                item, indexTransaction
                              ) in row.transactions"
                              :key="indexTransaction"
                              class="d-flex flex-column gap-1"
                            >
                              <VDivider
                                v-if="indexTransaction !== 0"
                                class="mt-2 mb-2"
                              />
                              <div class="d-flex align-center gap-2">
                                <div
                                  :class="`text-${
                                    resolveTransaction(item.isBonus).color
                                  }`"
                                >
                                  {{ resolveTransaction(item.isBonus).text }}
                                </div>
                                <DateFormat
                                  class="text-secondary"
                                  :date="item.date"
                                />
                              </div>
                              <div class="d-flex align-center gap-2">
                                <span>{{ item.managerName }}</span>
                                <span>-</span>
                                <span class="font-weight-semibold"
                                  >{{ formatNumber(item.sum) }} ₸</span
                                >
                              </div>
                              <div v-if="item.comment">
                                Комментарий: {{ item.comment }}
                              </div>
                            </div>
                          </div>
                          <div v-else class="text-secondary">Отсутствуют</div>
                        </div>
                      </div>
                    </VCardText>
                  </div>
                </div>
              </div>
            </VCard>
          </VCol>
          <VCol cols="12">
            <div class="d-flex align-center justify-space-between px-5">
              <span class="text-sm text-disabled">
                {{ paginationData }}
              </span>

              <PaginationWithInput
                v-model:currentPage="tableParams.pagination.currentPage"
                size="small"
                :total-visible="5"
                :total-pages="totalPages"
              />
            </div>
          </VCol>
        </VRow>
      </VCol>
      <VCol v-else cols="12">
        <div class="text-center pa-10">
          <VProgressCircular indeterminate color="primary" />
        </div>
      </VCol>
    </VRow>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmAcceptDialogOpen"
      confirmation-msg="Принять партнера(оплата)?"
      @confirm="acceptPartner"
    />
    <ConfirmationDialog
      v-model:isDialogVisible="isAcceptSupportManagerConfirmationDialog"
      confirmation-msg="Принять партнера(техподдержка)?"
      @confirm="acceptSupportPartner"
    />

    <SyncOfferModal
      v-if="isSyncOfferDialogOpen"
      v-model:id="selectedId"
      @close="isSyncOfferDialogOpen = false"
      @update="isSyncOfferDialogOpen = false"
    />
    <BatchChangeBotEnabled
      v-if="isBatchChangeBotEnabledDialogOpen"
      v-model:id="selectedId"
      @close="isBatchChangeBotEnabledDialogOpen = false"
      @update="isBatchChangeBotEnabledDialogOpen = false"
    />
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmSignInDialogOpen"
      confirmation-msg="Войти в партнера 😏?"
      @confirm="signInPartner"
    />
    <FormPartnerCommentDrawer
      v-model:id="selectedId"
      v-model:isDrawerOpen="isFormCommentDrawerOpen"
      @update-rows="fetchRows"
    />
    <PartnerCommentsModal
      v-if="isPartnerCommentDialogOpen"
      v-model:id="selectedId"
      @close="isPartnerCommentDialogOpen = false"
    />
    <PartnerBalanceModal
      v-if="isPartnerBalanceDialogOpen"
      v-model:id="selectedId"
      @close="isPartnerBalanceDialogOpen = false"
      @update-rows="fetchRows"
    />
    <PartnerChangeManagerModal
      v-if="isPartnerChangeManagerDialogOpen"
      v-model:id="selectedId"
      @close="isPartnerChangeManagerDialogOpen = false"
      @update-rows="fetchRows"
    />
    <PartnerChangeSupportManagerModal
      v-if="isPartnerChangeSupportManagerDialogOpen"
      v-model:id="selectedId"
      @close="isPartnerChangeSupportManagerDialogOpen = false"
      @update-rows="fetchRows"
    />
    <ShopDiscountModal
      v-if="isShopDiscountDialogOpen"
      :id="selectedId"
      @close="isShopDiscountDialogOpen = false"
      @update="updateDiscount"
    />

    <ShopPlanModal
      v-if="isShopPlanDialogOpen"
      :id="selectedId"
      :tariff-id="tariffId"
      type="manager"
      @close="isShopPlanDialogOpen = false"
      @update="fetchRows"
    />
    <ShopSpeedModal
      v-if="isShopSpeedDialogOpen"
      :id="selectedId"
      :queueTariffId="queueTariffId"
      type="manager"
      @close="isShopSpeedDialogOpen = false"
      @update="fetchRows"
    />
    <ShopExternalXmlModal
      v-if="isXmlIntegrationDialogOpen && selectedShopId"
      :shop-id="selectedShopId"
      @close="isXmlIntegrationDialogOpen = false"
    />
    <HalykShopPlanModal
      v-if="isHalykShopPlanDialogOpen"
      :id="selectedId"
      :tariff-id="tariffId"
      type="manager"
      @close="isHalykShopPlanDialogOpen = false"
      @update="fetchRows"
    />
    <HalykShopSpeedModal
      v-if="isHalykShopSpeedDialogOpen"
      :id="selectedId"
      :queueTariffId="queueTariffId"
      type="manager"
      @close="isHalykShopSpeedDialogOpen = false"
      @update="fetchRows"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isFullExportDialogVisible"
      confirmation-msg="Вы планируете начать полный экспорт"
      additional-color="warning"
      btn-text="Запустить"
      ref="dialogConfirmationFullExportWithPreloader"
      @confirm="confirmStartFullExport"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isConfirmRestartBot"
      confirmation-msg="Вы уверены что хотите перезапустить бота?"
      additional-msg="Не пользуйтесь этой функцией слишком часто"
      additional-color="warning"
      ref="dialogConfirmationWithPreloader1"
      @confirm="confirmRestartBot"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isConfirmRestartBotHalyk"
      confirmation-msg="Вы уверены что хотите перезапустить бота halyk?"
      additional-msg="Не пользуйтесь этой функцией слишком часто"
      additional-color="warning"
      ref="dialogConfirmationWithPreloaderHalyk"
      @confirm="confirmRestartBotHalyk"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isConfirmRestartSync"
      confirmation-msg="Вы уверены что хотите перезапустить синхронизацию?"
      additional-msg="Синхронизация происходит автоматически каждые полчаса"
      additional-color="warning"
      ref="dialogConfirmationWithPreloader"
      @confirm="confirmRestartSync"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isConfirmRestartSyncHalyk"
      confirmation-msg="Вы уверены что хотите перезапустить синхронизацию?"
      additional-msg="Синхронизация происходит автоматически каждые полчаса"
      additional-color="warning"
      ref="dialogConfirmationWithPreloaderHalykSync"
      @confirm="confirmRestartSyncHalyk"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isCleanCacheDialogOpen"
      confirmation-msg="Вы уверены что хотите очистить кэш?"
      additional-msg="Боту понадобится время, чтобы выставить уровни демпинга на товары"
      additional-color="warning"
      btn-text="Очистить"
      ref="dialogConfirmationCacheCleanWithPreloader"
      @confirm="cleanCache"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isCleanCacheDialogOpenHalyk"
      confirmation-msg="Вы уверены что хотите очистить кэш?"
      additional-msg="Боту понадобится время, чтобы выставить уровни демпинга на товары"
      additional-color="warning"
      btn-text="Очистить"
      ref="dialogConfirmationCacheCleanWithPreloaderHalyk"
      @confirm="cleanCacheHalyk"
    />
    <ConfirmationDialogWithLoader
      v-model:isDialogVisible="isDeleteWaitingMessagesDialogOpen"
      confirmation-msg="Вы уверены что хотите удалить сообщения в очереди?"
      additional-color="warning"
      btn-text="Удалить"
      ref="dialogConfirmationDeleteWaitingMessagesWithPreloader"
      @confirm="deleteMessages"
    />
    <ConfirmationDialog
      v-model:isDialogVisible="isTurboPlusTestDialogOpen"
      :confirmation-msg="'Вы активируете тестовый период TurboPlus на один день'"
      additional-color="info"
      @confirm="activateTestPeriodTurboPlus"
    />
    <ChangePartnerPaymentModal
      v-if="isChangePaymentDialogOpen"
      v-model:id="selectedId"
      @close="isChangePaymentDialogOpen = false"
      @update-rows="fetchRows"
    />
    <ConfirmationDialog
      v-model:isDialogVisible="isDeleteOldSkuOpen"
      confirmation-msg="Удалить старые товары?"
      @confirm="deleteOldSku"
    />
    <DiagnosticModal
      v-if="isDiagnosticPartnerDialogOpen"
      :shop-id="selectedShopId"
      :shop="selectedShop"
      @close="isDiagnosticPartnerDialogOpen = false"
      @update="fetchRows"
    />
    <ShopQuantityModal
      v-if="isShopQunatityDialogOpen"
      :is-kaspi-reviews-on="isKaspiReviewsOn"
      :is-orders-function-on="isOrdersFunctionOn"
      :shop-id="selectedId"
      :api-token="apiToken"
      @close="isShopQunatityDialogOpen = false"
      @update="fetchRows"
    />
    <RefuseReason
      v-if="isShowRefuseDialog"
      field="value"
      :value="true"
      enabled-text="Да"
      disabled-text="Нет"
      disabled-color="success"
      enabled-color="error"
      :payload="{}"
      :id="selectedId"
      @close="isShowRefuseDialog = false"
      @update="fetchRows"
    />
  </section>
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

.cursor:hover {
  transition: 0.4s;
  cursor: pointer;
}
</style>

<route lang="yaml">
meta:
  action: PartnerRead
  subject: Partner
</route>
