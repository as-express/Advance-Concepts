<script setup lang="ts">
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import shopNotFoundImage from '@/assets/images/illustrations/sitting-girl-with-laptop.png'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import ShopExternalAuthStatusError from '@/views/trade/shop/ShopExternalAuthStatusError.vue'
import { TABLE_MODULE } from '@/plugins/table/consts'
import ShopPlan from '@/views/trade/shop/ShopPlan.vue'
import { API_URL } from '@/plugins/consts'
import ShopFreezing from '@/views/trade/shop/ShopFreezing.vue'
import ShopBlocked from '@/views/trade/shop/ShopBlocked.vue'
import ShopIgnoreModal from '@/views/trade/shop/ShopIgnoreModal.vue'
import ShopMarginConfig from '@/views/trade/shop/ShopMarginConfig.vue'

const isConfirmDeleteDialogOpen = ref(false)
const isShopIgnoreDialogOpen = ref(false)

const preloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const {
  sendGet,
  sendPost,
} = senderRequest()

const currentRouter = useRouter()
const currentRoute = useRoute()
const shopTypeId = currentRoute.params.type

if (currentRoute.params.id !== 'kaspi')
  currentRouter.push('/trade/shop/kaspi/')

const fetchRows = async () => {
  preloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop/get-list', { shopTypeId })

  if (requestStatus) {
    const { list } = data
    if (list)
      rows.value = list
  }
  preloader.value = false
}

fetchRows()

const selectedId = ref(0)

const selectEntity = (id: number, event: string) => {
  selectedId.value = id
  if (event === 'shopIgnore')
    isShopIgnoreDialogOpen.value = true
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

  const { requestStatus } = <RequestResult> await sendPost('shop/delete', {
    id: selectedId.value,
  })

  if (requestStatus)
    await fetchRows()
}

const isPreloaderSynch = ref(false)

const synch = async (id: number) => {
  isPreloaderSynch.value = true

  const { requestStatus } = <RequestResult> await sendPost('shop-kaspi/synch', { id })

  if (requestStatus)
    await fetchRows()

  isPreloaderSynch.value = false
}

const getTypeTitle = () => {
  if (currentRoute.params.type === 'jmart')
    return 'JMart'

  return 'KASPI'
}

const changeExternalAuth = (id: number) => {
  return currentRouter.push({ name: 'trade-shop-form-kaspi-id', params: { id } })
}

const updateShopStatus = () => {
  localStorage.removeItem(`${TABLE_MODULE.SHOP_PRODUCT}_TABLE_PARAMS`)
}
</script>

<template>
  <section v-if="!preloader">
    <div
      v-if="rows.length === 0"
      class="justify-center h-100 align-center"
    >
      <div class="text-center mt-8">
        <img
          :src="shopNotFoundImage"
          height="200"
        >
        <h2 class="mt-2">
          Магазины {{ getTypeTitle() }} отсутствуют
        </h2>
        <h3>
          Но это легко исправить 😉
        </h3>
        <VBtn
          prepend-icon="tabler-plus"
          class="mt-6"
          variant="tonal"
          :to="{ name: 'trade-shop-form-kaspi-id', params: { id: 'new' } }"
        >
          Добавить магазин
        </VBtn>
      </div>
    </div>
    <VRow v-else>
      <VCol cols="12">
        <VCard>
          <!-- 👉 Filters -->
          <div class="d-flex flex-wrap gap-4 pa-3 align-center">
            <div class="v-card-title">
              Магазины {{ getTypeTitle() }}
            </div>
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
              :to="{ name: 'trade-shop-form-kaspi-id', params: { id: 'new' } }"
            >
              Добавить
            </VBtn>
          </div>
        </VCard>
      </VCol>
      <VCol
        v-for="row in rows"
        :key="row.id"
        cols="12"
        md="12"
      >
        <VCard>
          <VCardText class="border-b">
            <div class="d-flex justify-space-between align-center">
              <div
                class="d-flex align-center"
              >
                <TableAvatar
                  :size="50"
                  :img="row.logo"
                  icon="building-store"
                />
                <div>
                  <div class="d-flex align-center">
                    <a
                      :href="`https://kaspi.kz/shop/info/merchant/${row.uniqueId}/address-tab/`"
                      target="_blank"
                      class="text-link font-weight-semibold"
                    >
                      {{ row.name }}
                    </a>
                  </div>

                  <div class="d-flex gap-2 mt-1 text-sm">
                    <div>
                      ID: {{ row.id }}
                    </div>
                    <span v-if="row.isUseXml">/</span>
                    <a
                      v-if="row.isUseXml"
                      :href="`${API_URL}/shop/xml/get-xml/${row.id}/${row.uniqueId}`"
                      target="_blank"
                      class="text-primary"
                    >Ссылка XML</a>
                  </div>
                </div>
              </div>
              <div>
                <VBtn
                  v-if="1 === 2"
                  icon
                  size="x-small"
                  variant="plain"
                  color="default"
                  :disabled="isPreloaderSynch"
                  @click="synch(row.id)"
                >
                  <VIcon
                    v-if="!isPreloaderSynch"
                    size="22"
                    icon="tabler-refresh"
                  />
                  <VProgressCircular
                    v-else
                    size="22"
                    indeterminate
                  />
                  <VTooltip
                    location="top"
                    transition="scale-transition"
                    activator="parent"
                  >
                    Синхронизировать города, точки продаж, лого и т.д
                  </VTooltip>
                </VBtn>
                <VBtn
                  icon
                  size="x-small"
                  variant="plain"
                  color="default"
                  :to="{ name: 'trade-shop-form-kaspi-id', params: { id: row.id } }"
                >
                  <VIcon
                    size="22"
                    icon="tabler-pencil"
                  />
                </VBtn>
                <VBtn
                  icon
                  size="x-small"
                  variant="plain"
                  color="default"
                  @click="deleteEntity(row.id)"
                >
                  <VIcon
                    size="22"
                    icon="tabler-trash"
                  />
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
            <ShopBlocked
              v-else-if="row.isBlocked"
            />
            <ShopExternalAuthStatusError
              v-else-if="!row.isExternalAuthStatus"
              :auth-type="row.authType"
              @change="changeExternalAuth(row.id)"
            />
            <div
              class="d-flex flex-wrap"
            >
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    Информация
                  </div>
                  <p class="text-sm pt-1 text-warning">
                    Наведите на иконку, чтобы увидеть подсказку
                  </p>
                  <VTimeline
                    align="start"
                    justify="center"
                    truncate-line="both"
                    density="compact"
                  >
                    <VTimelineItem
                      v-if="row.isUseXml"
                      size="x-small"
                      fill-dot
                    >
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
                          Предзаказ
                        </span>
                        <StatusBoolean
                          :status="row.isAllowedPreOrder"
                          enabled-text="Разрешен KASPI"
                          variant="text"
                        />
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
                              icon="tabler-package-export"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            У ключевых партнеров KASPI фиксированная стоимость KASPI доставки<br>
                            Если Вы являетесь ключевым партнером, укажите свою стоимость
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Стоимость KASPI доставки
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
                              icon="tabler-percentage"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Вы можете указать процент, который будет вычитаться из маржи<br>
                            Например: налог или комиссия за снятие в банкомате
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Минус процент от маржи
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
                    <VTimelineItem
                      size="x-small"
                      fill-dot
                    >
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
                            Если у Вас подключена KASPI доставка, Вы можете включить данный ползунок<br>
                            Тогда маржа будет отображаться с учетом стоимости доставки
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Маржа с учетом доставки
                        </span>
                        <SwitchEditable
                          v-model:value="row.isUseMarginDelivery"
                          api="shop/update-option"
                          field="isUseMarginDelivery"
                          :payload="{ id: row.id }"
                          type="switch"
                        />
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
                              icon="tabler-discount-2"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            У ключевых партнеров KASPI есть скидка на комиссии<br>
                            Если Вы являетесь ключевым партнером, укажите скидку в процентах
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Скидка на комиссии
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
                              icon="tabler-calendar"
                              color="secondary"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Добавлен
                        </span>
                        <DateFormat
                          disabled-time-ago
                          :date="row.created"
                        />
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
                              icon="tabler-arrows-transfer-up"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Если у Вас много товаров или нужен предзаказ<br>
                            включите данный ползунок.<br>
                            Установите ссылку XML в кабинете KASPI<br>
                            Если не понятно, обратитесь к менеджеру.
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Обмен через XML
                        </span>
                        <SwitchEditable
                          v-model:value="row.isUseXml"
                          api="shop/update-option"
                          field="isUseXml"
                          :payload="{ id: row.id }"
                          type="switch"
                        />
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
                              icon="tabler-check"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            На отключенный магазин изменения не будут применяться<br>
                            Если необходимо временно отключить магазин, используйте ползунок
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          {{ row.isActive ? 'Активен' : 'Неактивен' }}
                        </span>
                        <SwitchEditable
                          v-model:value="row.isActive"
                          api="shop/update-option"
                          field="status"
                          :payload="{ id: row.id }"
                          type="switch"
                          @update="updateShopStatus"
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
                    Настройки бота
                  </div>
                  <p class="text-sm pt-1 text-error">
                    {{ !$can('KaspiShopBot', 'KaspiShop') ? 'У Вас нет доступа изменять настройки бота' : '&nbsp;' }}
                  </p>
                  <VTimeline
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
                              icon="tabler-building-community"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Неактивные города будут обновляться по основному городу<br>Можете поменять его в любой момент
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Основной город
                        </span>
                        <span>{{ row.mainCityName }}</span>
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
                              icon="tabler-arrow-down"
                              color="error"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Бот будет опускать цену
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Автоснижение
                        </span>
                        <SwitchEditable
                          v-model:value="row.isBotDown"
                          api="shop/update-option"
                          field="isBotDown"
                          :payload="{ id: row.id }"
                          type="switch"
                          :disabled="!$can('KaspiShopBot', 'KaspiShop')"
                        />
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
                              icon="tabler-arrow-up"
                              color="success"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Бот будет поднимать цену
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Автоповышение
                        </span>
                        <SwitchEditable
                          v-model:value="row.isBotUp"
                          api="shop/update-option"
                          field="isBotUp"
                          :payload="{ id: row.id }"
                          type="switch"
                          :disabled="!$can('KaspiShopBot', 'KaspiShop')"
                        />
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
                              icon="tabler-current-location"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Если мин.цена не позволяет встать на первое место<br>
                            и включен данный флаг, бот поставить мин.цену.<br>
                            В противном случае займет возможное место.
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Добивать до мин.цены
                        </span>
                        <SwitchEditable
                          v-model:value="row.isPushToMinPrice"
                          api="shop/update-option"
                          field="isPushToMinPrice"
                          :payload="{ id: row.id }"
                          type="switch"
                          :disabled="!$can('KaspiShopBot', 'KaspiShop')"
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
                            На сколько бот будет опускать цену<br>
                            В товарах Вы можете указать индивидуальный шаг для товара
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Шаг опускания
                        </span>
                        <InputEditable
                          v-model:value="row.botStep"
                          append=" ₸"
                          field="botStep"
                          format="number"
                          api="shop/update-option"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                          :disabled="!$can('KaspiShopBot', 'KaspiShop')"
                        />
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
                              icon="tabler-truck"
                              color="warning"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Если Вы не хотите обгонять магазины у которых только KASPI доставка (нет самовывоза или доставки)<br>
                            Включите данный ползунок
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Не демпинговать межгород
                        </span>
                        <SwitchEditable
                          v-model:value="row.isIgnoreIntercityDelivery"
                          api="shop/update-option"
                          field="isIgnoreIntercityDelivery"
                          :payload="{ id: row.id }"
                          type="switch"
                          :disabled="!$can('KaspiShopBot', 'KaspiShop')"
                        />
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
                              icon="tabler-alert-hexagon-off"
                              color="error"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            На сколько бот будет опускать цену<br>
                            В товарах Вы можете указать индивидуальный шаг для товара
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Не обгонять магазины
                        </span>
                        <div>
                          <a
                            class="text-link"
                            @click="selectEntity(row.id, 'shopIgnore')"
                          >{{ row.ignoreShopCount }} шт</a>
                        </div>
                      </div>
                    </VTimelineItem>
                  </VTimeline>
                </VCardText>
              </div>
              <VDivider vertical />
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    Тариф / Лимиты
                  </div>
                  <p class="text-sm pt-1 text-warning">
                    Оплата списывается автоматически с баланса
                  </p>
                  <ShopPlan
                    :shop="row"
                    @update="fetchRows"
                  />
                </VCardText>
              </div>
            </div>
          </div>
          <ShopMarginConfig
            :id="row.id"
            type="shop"
            :use-margin="row.useMargin"
            :margin="row.margin"
            :margin-type="row.marginType"
          />
        </VCard>
      </VCol>
    </VRow>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="`${'Удалить KASPI магазин'}?`"
      additional-msg="Хорошо подумайте, удаление необратимо!<br>Будут удалены все товары, мин.цены и т.д"
      additional-color="error"
      @confirm="deleteConfirm"
    />
    <ShopIgnoreModal
      v-if="isShopIgnoreDialogOpen"
      :id="selectedId"
      @close="isShopIgnoreDialogOpen = false"
    />
  </section>

  <div
    v-else
    class="text-center pa-10"
  >
    <VProgressCircular
      indeterminate
      color="primary"
    />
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
  action: KaspiShopForm
  subject: KaspiShop
</route>

