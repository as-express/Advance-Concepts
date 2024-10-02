<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import {
  getPaginationData,
  getTableParams,
  saveTableParams,
} from '@/shared/table/service'
import formatUtils from '@/shared/format.utils'

import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'
import PartnerCommentsModal from '@/views/account/partner/PartnerCommentsModal.vue'
import FormPartnerCommentDrawer from '@/views/account/partner/FormPartnerCommentDrawer.vue'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import { addMultipleAccount, saveLoginData } from '@/shared/auth/service'
import PartnerBalanceModal from '@/views/account/partner/PartnerBalanceModal.vue'
import PartnerChangeManagerModal from '@/views/account/partner/PartnerChangeManagerModal.vue'
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import { TABLE_MODULE } from '@/shared/table/consts'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import { useTradeProductStore } from '@/shared/TradeProduct/TradeProductStore'
import others from '@/shared/navigation/vertical/others'
import AppDateTimePicker from '@/@core/components/AppDateTimePicker.vue'
import OrderAnalytics from '@/layouts/components/OrderAnalytics.vue'
import sliderBar1 from '@/assets/images/illustrations/sitting-girl-with-laptop.png'
import ApiKeyModal from '@/views/trade/shop/ApiKeyModal.vue'

const { formatNumber, formatDate, formatPhone } = formatUtils()

const moduleName = TABLE_MODULE.KASPI_ORDERS

interface PartnerRow {
  id: number
  company: string
  balance: number
  created: number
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

const isPreloader = ref(false)
const isDeleteEntityId = ref(0)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref<PartnerRow[]>([])
const selectedId = ref(0)

const isConfirmDeleteDialogOpen = ref(false)
const isPartnerCommentDialogOpen = ref(false)
const isConfirmAcceptDialogOpen = ref(false)
const isFormCommentDrawerOpen = ref(false)
const isConfirmSignInDialogOpen = ref(false)
const isPartnerBalanceDialogOpen = ref(false)
const isPartnerChangeManagerDialogOpen = ref(false)
const shops = ref([])
const selectedShop = ref()
const selectedShopId = ref<number | null>(null)
const dateRange = ref()
const isApikeyDialogVisible = ref(false)
const apiToken = computed(() => selectedShop.value?.apiToken || null)

const dateFrom = ref()
const dateTo = ref()

const { sendGet, sendPost } = senderRequest()

const filters = {}

const tableParams = reactive(getTableParams(moduleName, filters))
delete tableParams.filter.dateFrom
delete tableParams.filter.dateTo

const getShops = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list-compact', tableParams)
  )

  if (requestStatus) {
    if (data.list.length > 0) {
      shops.value = data.list
      return true
    }
  }

  return false
}

const fetchRows = async () => {
  saveTableParams(moduleName, tableParams)

  if (shops.value.length === 0) {
    const isSuccess = await getShops()
    if (!isSuccess || shops.value.length === 0) return
    tableParams.shopId = shops.value[0]?.id
    selectedShopId.value = shops.value[0]?.id
    selectedShop.value = shops.value[0]
  }

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('order/get-list', tableParams)
  )
  if (requestStatus) {
    const { list, total, pages } = data

    rows.value = list
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
  }
  isPreloader.value = false
}

fetchRows()

watch(
  () => tableParams,
  async () => {
    await fetchRows()
  },
  { deep: true }, // Set deep: true to track nested changes in tableParams
)

const paginationData = computed(() => {
  return getPaginationData(
    rows.value.length,
    tableParams.pagination.currentPage,
    tableParams.pagination.perPage,
    totalRows.value,
  )
})

const selectShop = (shopId: number) => {
  tableParams.pagination.currentPage = 1
  tableParams.shopId = shopId
  selectedShopId.value = shopId
  selectedShop.value = shops.value.find((item) => item.id == shopId)
}

const searchQuery = ref(tableParams.search)

const onSearch = debounce((e) => {
  tableParams.pagination.currentPage = 1
  tableParams.search = e.target.value
}, 500)

const handlePerPageChange = (value: number) =>
  (tableParams.pagination.perPage = value)

watch(dateRange, (newRange) => {
  if (newRange && newRange.includes(' — ')) {
    const [from, to] = newRange.split(' — ')
    dateFrom.value = from
    dateTo.value = to

    tableParams.filter.dateFrom = dateFrom.value
    tableParams.filter.dateTo = dateTo.value

    fetchRows()
  } else {
    dateFrom.value = ''
    dateTo.value = ''

    delete tableParams.filter.dateFrom
    delete tableParams.filter.dateTo
  }
})

const clearDate = () => {
  dateRange.value = ''
  delete tableParams.filter.dateTo
  delete tableParams.filter.dateFrom
}

const shouldShowTable = (order: any) => {
  return (
    order.isHandledNew &&
    order.nomenclature?.some((item) => item.removedDate !== null)
  )
}

const clearSearch = () => {
  tableParams.pagination.currentPage = 1
  tableParams.search = ''
  fetchRows()
}

const sorted = (sortBy: string, isSortDesc: boolean) => {
  tableParams.sort.sortBy = sortBy
  tableParams.sort.isSortDesc = isSortDesc
}

const selectEntity = (id: number, type: string) => {
  selectedId.value = id
  if (type === 'delete') isConfirmDeleteDialogOpen.value = true
  else if (type === 'openComments') isPartnerCommentDialogOpen.value = true
  else if (type === 'addComment') isFormCommentDrawerOpen.value = true
  else if (type === 'signInPartner') isConfirmSignInDialogOpen.value = true
  else if (type === 'balance') isPartnerBalanceDialogOpen.value = true
  else if (type === 'changeManager')
    isPartnerChangeManagerDialogOpen.value = true
  else isConfirmAcceptDialogOpen.value = true
}

const filterItems = [
  // {
  //   name: 'Новые',
  //   value: 'new',
  // },
  {
    name: 'В обработке',
    value: 'approvedByBank',
  },
  {
    name: 'Приняты',
    value: 'acceptedByMerchant',
  },
  {
    name: 'Выданы',
    value: 'completed',
  },
  {
    name: 'Отменены',
    value: 'cancelled',
  },
]

const clickFilter = (value: string) => {
  tableParams.filter[value] = !tableParams.filter[value]
}

const resolveState = (state: string) => {
  if (state === 'NEW') return { text: 'Новый', color: 'info' }

  if (state === 'DELIVERY') return { text: 'Доставка', color: 'warning' }

  if (state === 'DELIVERY_PICKUP') return { text: 'Самовывоз', color: 'info' }

  if (state === 'KASPI_DELIVERY')
    return { text: 'Kaspi Доставка', color: 'error' }

  if (state === 'ARCHIVE') return { text: 'Архив', color: 'secondary' }

  return { text: state, color: 'info' }
}

const resolveStatus = (status: string) => {
  if (status === 'COMPLETED') return { text: 'Выдан', color: 'success' }

  if (status === 'CANCELLED') return { text: 'Отменен', color: 'error' }

  if (status === 'ACCEPTED_BY_MERCHANT')
    return { text: 'Принят', color: 'info' }

  if (status === 'APPROVED_BY_BANK')
    return { text: 'В обработке', color: 'warning' }

  return { text: status, color: 'info' }
}

const resolvePaymentType = (type: string) => {
  if (type === 'PAY_WITH_CREDIT') return 'Кредит'

  return 'KASPI GOLD'
}

const resolveDeliveryType = (type: string, isIntercityDelivery: boolean) => {
  if (type === 'DELIVERY_REGIONAL_TODOOR')
    return { title: 'Способ доставки', text: 'Kaspi Доставка' }

  if (type === 'DELIVERY_PICKUP' && isIntercityDelivery)
    return { title: 'Способ самовывоза', text: 'Postomat' }

  if (type === 'DELIVERY_PICKUP')
    return { title: 'Способ самовывоза', text: 'Из магазина' }

  if (type === 'DELIVERY_LOCAL')
    return { title: 'Способ доставки', text: 'По городу' }

  return type
}
</script>

<template>
  <section>
    <VRow>
      <VCol cols="12">
        <VCard title="Заказы">
          <VCard>
            <div class="pa-4">
              <VBtnToggle
                v-model="selectedShopId"
                mandatory
                divided
                class="h-max overflow-x-scroll md:overflow-x-hidden"
                color="primary"
                variant="outlined"
              >
                <VBtn
                  v-for="(shop, key) in shops"
                  :key="key"
                  size="small"
                  :value="shop.id"
                  style="height: 30px"
                  @click="selectShop(shop.id)"
                >
                  {{ shop.name }}
                </VBtn>
              </VBtnToggle>
            </div>
          </VCard>
          <VDivider />
          <div v-show="apiToken">
            <VCard class="mt-5">
              <OrderAnalytics :shop-id="selectedShopId" />
            </VCard>
          </div>
          <VDivider />
          <div v-if="apiToken">
            <VCardText class="d-flex flex-wrap gap-4">
              <VResponsive min-width="250">
                <VTextField
                  v-model="searchQuery"
                  prepend-inner-icon="tabler-search"
                  placeholder="Поиск по номеру заказа"
                  clearable
                  @input="onSearch"
                />
              </VResponsive>
              <div class="ml-2 d-none d-lg-block" style="width: 80px">
                <VSelect
                  variant="outlined"
                  density="compact"
                  :items="[10, 20, 30, 50, 100]"
                  :value="tableParams.pagination.perPage"
                  @update:model-value="handlePerPageChange"
                />
              </div>
            </VCardText>
            <VCardText>
              <div class="d-flex gap-5 align-center">
                <div class="mwidth">
                  <AppDateTimePicker
                    v-model="dateRange"
                    label="Выберите период"
                    :config="{ mode: 'range' }"
                  />
                </div>
                <div><VBtn @click="clearDate">Очистить</VBtn></div>
              </div>
            </VCardText>
            <VCardText class="d-flex flex-wrap gap-2">
              <VBtn
                v-for="(item, index) in filterItems"
                :key="index"
                size="x-small"
                variant="tonal"
                :color="
                  tableParams.filter[item.value] ? `primary` : `secondary`
                "
                @click="clickFilter(item.value)"
              >
                {{ item.name }}
              </VBtn>
            </VCardText>
          </div>
        </VCard>
      </VCol>
      <VCol v-if="!isPreloader" cols="12">
        <VRow>
          <VCol v-if="rows.length > 3" cols="12">
            <div class="d-flex align-center justify-space-between px-5">
              <span class="text-sm text-disabled">
                {{ paginationData }}
              </span>

              <VPagination
                v-model="tableParams.pagination.currentPage"
                size="small"
                :total-visible="5"
                :length="totalPages"
              />
            </div>
          </VCol>
          <VCol v-for="(order, key) in rows" :key="key" cols="12" md="12">
            <VCard>
              <VCardText class="border-b">
                <div
                  class="d-flex flex-column flex-md-row justify-space-between align-center"
                >
                  <div class="d-flex align-center">
                    <div class="d-flex flex-column">
                      <div class="font-weight-semibold">
                        <span class="text-standart-theme"
                          >№ {{ order.code }}</span
                        >
                        /
                        <span
                          :class="`text-${resolveState(order.state).color}`"
                          >{{ resolveState(order.state).text }}</span
                        >
                        /
                        <span>
                          <a
                            :href="`https://kaspi.kz/mc/#/orders/${order.code}`"
                            target="_blank"
                          >
                            Ссылка на заказ</a
                          >
                        </span>
                      </div>
                      <div class="text-sm d-flex gap-2 flex-wrap align-center">
                        <!-- <div class="d-flex align-center">
                          {{ shops }}
                        </div> -->
                        <div class="d-flex align-center gap-1">
                          <!-- / -->
                          {{ order.customerFirstName }}
                          {{ order.customerLastName }}
                        </div>
                        <div class="d-flex align-center gap-1">
                          /
                          <a
                            class="text-link text-no-wrap"
                            :href="`tel:+7${order.customerCellPhone}`"
                            >{{ formatPhone(order.customerCellPhone) }}</a
                          >
                        </div>
                      </div>
                    </div>
                  </div>
                  <!-- <div class="d-flex mt-2 mt-md-0">
                    <VBtn
                      v-if="order.state === 'NEW'"
                      icon
                      size="x-small"
                      color="default"
                      variant="plain"
                    >
                      <VIcon size="20" icon="tabler-check" />
                    </VBtn>
                    <VBtn
                      v-if="
                        order.state !== 'ARCHIVE' &&
                        order.status === 'ACCEPTED_BY_MERCHANT'
                      "
                      icon
                      size="x-small"
                      variant="plain"
                      color="default"
                    >
                      <VIcon size="22" icon="tabler-circle-check-filled" />
                    </VBtn>
                    <VBtn
                      v-if="order.state !== 'ARCHIVE'"
                      icon
                      size="x-small"
                      variant="plain"
                      color="default"
                    >
                      <VIcon size="22" icon="tabler-x" />
                    </VBtn>
                  </div> -->
                </div>
              </VCardText>

              <div class="position-relative">
                <div class="d-flex flex-wrap">
                  <div class="shopConfig">
                    <VCardText class="pt-3 pb-5">
                      <div class="font-weight-semibold pb-4 text-sm">
                        Информация
                        <span v-if="order.signatureRequired" class="text-info"
                          >(Требует подписания)</span
                        >
                      </div>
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
                                  icon="tabler-check"
                                  :color="resolveStatus(order.status).color"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular"> Статус </span>
                            <div
                              :class="`text-${
                                resolveStatus(order.status).color
                              }`"
                            >
                              {{ resolveStatus(order.status).text }}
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
                              Дата поступления
                            </span>
                            <div>
                              <BaseFormatDate
                                class="font-weight-medium"
                                :date="order.creationDate"
                              />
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
                            <span class="font-weight-regular"> Сумма </span>
                            <div>{{ formatNumber(order.totalPrice) }} ₸</div>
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
                                  icon="tabler-brand-mastercard"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              Способ оплаты
                            </span>
                            <div>
                              {{ resolvePaymentType(order.paymentMode) }}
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
                                  icon="tabler-truck-delivery"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <span class="font-weight-regular">
                              {{
                                resolveDeliveryType(
                                  order.deliveryMode,
                                  order.isIntercityDelivery,
                                ).title
                              }}
                            </span>
                            <div>
                              {{
                                resolveDeliveryType(
                                  order.deliveryMode,
                                  order.isIntercityDelivery,
                                ).text
                              }}
                            </div>
                          </div>
                        </VTimelineItem>
                        <VTimelineItem
                          v-if="order.cityName"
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
                                  icon="tabler-map-pin"
                                  color="secondary"
                                />
                              </VAvatar>
                            </div>
                          </template>

                          <div
                            class="d-flex justify-space-between text-subtitle-2"
                          >
                            <div>
                              <span class="font-weight-regular"> Город </span>
                            </div>
                            <div>
                              {{
                                order.cityName
                                  ? order.cityName
                                  : 'Город не указан'
                              }}
                            </div>
                          </div>
                        </VTimelineItem>
                      </VTimeline>
                    </VCardText>
                  </div>
                  <VDivider class="d-none d-md-block" vertical />
                  <div class="shopConfig">
                    <VCardText class="pt-3 pb-3 pr-0 pl-0">
                      <div class="pr-3 pl-3 font-weight-semibold pb-4 text-sm">
                        Товары ({{ order.nomenclature.length }})
                      </div>
                      <div>
                        <div
                          v-for="(product, index) in order.nomenclature"
                          :key="index"
                        >
                          <VDivider v-if="index !== 0" class="mt-2 mb-2" />
                          <div class="d-flex align-center pr-3 pl-3">
                            <!-- <TableAvatar
                              :use-cdn="false"
                              :img="nomenclature.product.thumbnailUrl"
                              rounded="sm"
                            /> -->
                            <div class="text-sm">
                              <div class="order-product-name">
                                <a
                                  class="text-link shop-name"
                                  :href="`https://kaspi.kz/shop/p/p-${product.id}`"
                                  target="_blank"
                                  >{{ product.name }}</a
                                >
                              </div>
                              <div class="mt-1 text-standart-theme">
                                {{ product.id }} /
                                {{ formatNumber(product.basePrice) }} ₸ /
                                {{ product.quantity }} шт.
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </VCardText>
                  </div>
                  <VDivider class="d-none d-md-block" vertical />
                  <div class="shopConfig">
                    <VCardText class="pt-3 pb-3">
                      <div class="font-weight-semibold pb-4 text-sm">
                        Доп. информация
                      </div>
                      <div class="d-flex flex-column">
                        <span v-if="order.deliveryAddress"
                          ><span class="font-weight-bold mr-1">Адрес:</span>
                          {{ order.deliveryAddress }}</span
                        >
                        <span class="mt-3 font-weight-bold"> Остатки: </span>
                        <VSimpleTable
                          v-if="shouldShowTable(order)"
                          class="mt-4"
                        >
                          <thead>
                            <tr>
                              <th class="text-left">Код товара</th>
                              <th class="text-left">Снято</th>
                              <th class="text-left">Снят с продажи</th>
                              <th class="text-left">Кол-во до снятия</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="(item, index) in order.nomenclature"
                              :key="index"
                            >
                              <td>{{ item.id }}</td>
                              <td>{{ item.quantity }}</td>
                              <td>
                                <span
                                  v-if="item.isSentToArchive"
                                  class="text-success"
                                >
                                  Да </span
                                ><span v-else class="text-info">Нет</span>
                              </td>
                              <td>
                                <span v-if="item.quantityBeforeRemoving"
                                  >{{ item.quantityBeforeRemoving }} </span
                                ><span v-else class="text-info">Нет</span>
                              </td>
                            </tr>
                          </tbody>
                        </VSimpleTable>
                        <div v-else class="text-info">
                          Функция контроля остатков не использовалась на этом
                          заказе
                        </div>
                      </div>
                    </VCardText>
                  </div>
                </div>
              </div>
            </VCard>
          </VCol>
          <VCol v-if="apiToken" cols="12">
            <div class="d-flex align-center justify-space-between px-5">
              <span class="text-sm text-disabled">
                {{ paginationData }}
              </span>

              <VPagination
                v-model="tableParams.pagination.currentPage"
                size="small"
                :total-visible="5"
                :length="totalPages"
              />
            </div>
          </VCol>
          <VCol v-else-if="shops.length === 0" class="d-flex justify-center">
            <div class="text-center mt-8">
              <img :src="sliderBar1" height="200" />
              <h2 class="mt-2">Магазины KASPI отсутствуют</h2>
              <h3>Но это легко исправить 😉</h3>
              <VBtn
                prepend-icon="tabler-plus"
                class="mt-6"
                variant="tonal"
                :to="{
                  name: 'trade-integration-kaspi-shop-form-id',
                  params: { id: 'new' },
                }"
              >
                Добавить магазин
              </VBtn>
            </div>
          </VCol>
          <VCol v-else>
            <div class="text-center mt-8">
              <h2 class="mt-2">API ключ не добавлен</h2>
              <h3>Но это легко исправить 😉</h3>
              <VBtn
                @click="isApikeyDialogVisible = true"
                prepend-icon="tabler-plus"
                class="mt-6"
                variant="tonal"
              >
                Добавить API ключ
              </VBtn>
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
    <ApiKeyModal
      v-if="isApikeyDialogVisible"
      :shop-name="selectedShop?.name"
      :shop-id="selectedShop?.id"
      :api-token="selectedShop?.apiToken"
      @close="isApikeyDialogVisible = false"
      @update="getShops"
    />
  </section>
</template>

<style lang="scss">
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 10px;
}
.v-timeline-item__body {
  padding-inline-start: 16px !important;
}

.shopConfig {
  flex: 1 1 300px;
}

.mwidth {
  min-width: 250px;
}
</style>

<route lang="yaml">
meta:
  action: OrderRead
  subject: Order
</route>
