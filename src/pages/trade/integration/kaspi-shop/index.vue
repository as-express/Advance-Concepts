<script setup lang="ts">
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import sliderBar1 from '@/assets/images/illustrations/sitting-girl-with-laptop.png'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import formatUtils from '@/plugins/format.utils'
import KaspiShopInfo from '@/views/trade/integration/kaspi-shop/components/KaspiShopInfo.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'

const { formatNumber } = formatUtils()

const isConfirmDeleteDialogOpen = ref(false)

const preloader = ref(true)
const totalRows = ref(0)
const totalPages = ref(1)
const rows = ref([])

const {
  sendGet,
  sendPost,
} = senderRequest()

const fetchRows = async () => {
  preloader.value = true

  const res = <RequestResult> await sendGet('integration-kaspi-shop/get-list', {})
  if (res.requestStatus) {
    const { list, total, pages } = res.data

    rows.value = list
    totalPages.value = pages !== 0 ? pages : 1
    totalRows.value = total
  }
  preloader.value = false
}

fetchRows()

const selectedId = ref(0)

const deleteEntity = (id: number) => {
  selectedId.value = id
  isConfirmDeleteDialogOpen.value = true
}

const deleteConfirm = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  const res = <RequestResult> await sendPost('integration-kaspi-shop/delete', {
    id: selectedId.value,
  })

  if (res.requestStatus)
    fetchRows()
}

const sendChange = async (value: any, shopId: string, field: string, type: string) => {
  const res = <RequestResult> await sendPost(`integration-kaspi-shop/update-field-${type}`, {
    shopId,
    field,
    value,
  })

  if (res.requestStatus) {

  }
}

const toggleSwitch = (e, shopId: string, field: string) => {
  sendChange(e.target.checked, shopId, field, 'boolean')
}

const relaunch = async (integrationId: number) => {
  const { requestStatus, data } = <RequestResult> await sendPost('integration/relaunch', { integrationTypeId: 'kp', id: integrationId })
}
</script>

<template>
  <section v-if="!preloader">
    <div
      v-if="totalRows === 0"
      class="justify-center h-100 align-center"
    >
      <div class="text-center mt-8">
        <img
          :src="sliderBar1"
          height="200"
        >
        <h2 class="mt-2">
          Магазины KASPI отсутствуют
        </h2>
        <h3>
          Но это легко исправить 😉
        </h3>
        <VBtn
          prepend-icon="tabler-plus"
          class="mt-6"
          variant="tonal"
          :to="{ name: 'trade-integration-kaspi-shop-form-id', params: { id: 'new' } }"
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
              Магазины KASPI
            </div>
            <VSpacer />
            <VBtn
              icon="tabler-flag-filled"
              variant="text"
              color="info"
            />
            <VBtn
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'trade-integration-kaspi-shop-form-id', params: { id: 'new' } }"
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
                  :img="row.logo"
                  icon="building-store"
                />
                <div>
                  <a
                    :href="`https://kaspi.kz/shop/ereimentay/info/merchant/${row.id}/address-tab/`"
                    target="_blank"
                    class="text-link font-weight-semibold"
                  >
                    {{ row.name }}
                  </a>
                  <div>
                    <a
                      href="#"
                      class="text-subtitle-2 text-primary"
                    >Ссылка XML</a>
                  </div>
                </div>
              </div>
              <div>
                <VBtn
                  icon
                  size="x-small"
                  variant="plain"
                  color="default"
                  @click="relaunch(row.integrationId)"
                >
                  <VIcon
                    size="22"
                    icon="tabler-refresh"
                  />
                </VBtn>
                <VBtn
                  icon
                  size="x-small"
                  variant="plain"
                  color="default"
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
                  @click="deleteEntity(row.integrationId)"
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
            <div
              v-if="!row.planStatus"
              class="position-absolute w-100 h-100 d-flex flex-column align-center justify-center gap-6"
              style="z-index:1"
            >
              <div class="text-center">
                <h1>У магазина истек тариф 🥴</h1>
                <div>Оплатите скорее, чтобы не терять прибыль</div>
              </div>
              <div class="d-flex gap-4">
                <VBtn color="success">
                  Продлить
                </VBtn>
                <VBtn variant="outlined">
                  Разморозить на 3 дня
                </VBtn>
              </div>
            </div>
            <div
              class="d-flex flex-wrap"
              :class="{ shopBlur: !row.planStatus }"
            >
              <div class="shopConfig">
                <KaspiShopInfo
                  :allowed-pre-order="row.allowedPreOrder"
                  :delivery="row.delivery"
                  :kaspi-delivery="row.kaspiDelivery"
                  :created="row.created"
                  :status="row.status"
                />
              </div>
              <VDivider vertical />
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    Настройки бота
                  </div>
                  <p class="text-caption pt-1 text-error">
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
                          Опускание
                        </span>
                        <SwitchEditable
                          v-model:value="row.botDown"
                          api="integration-kaspi-shop/update-field"
                          field="botDown"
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
                          Поднятие
                        </span>
                        <SwitchEditable
                          v-model:value="row.botUp"
                          api="integration-kaspi-shop/update-field"
                          field="botUp"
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
                              icon="tabler-arrows-down"
                              color="info"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Бот будет демпинговать наперед и удерживать позицию
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Демпинг наперёд
                        </span>
                        <SwitchEditable
                          v-model:value="row.dumpingHead"
                          api="integration-kaspi-shop/update-field"
                          field="dumpingHead"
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
                              icon="tabler-robot"
                              color="warning"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Бот будет сам определять шаг на основе действий конкурентов
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Адаптивный шаг
                        </span>
                        <SwitchEditable
                          v-model:value="row.adaptiveStep"
                          api="integration-kaspi-shop/update-field"
                          field="adaptiveStep"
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
                            На сколько бот будет опускать цену
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Шаг опускания
                        </span>
                        <InputEditable
                          v-model:value="row.step"
                          append=" ₸"
                          field="step"
                          api="integration-kaspi-shop/update-field"
                          :payload="{ id: row.id }"
                          not-visible-append-null
                          :disabled="!$can('KaspiShopBot', 'KaspiShop')"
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
                    Тариф / Лимиты
                  </div>
                  <p class="text-sm pt-1 text-warning">
                    Оплата списывается автоматически с баланса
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
                              icon="tabler-tag"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Текущий тариф магазина
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Тариф
                        </span>
                        <div v-if="row.planPrice > 0">
                          {{ formatNumber(row.planPrice) }} ₸ / мес. <a class="text-link text-caption">(изменить)</a>
                        </div>
                        <span
                          v-else
                          class="text-success"
                        >Бесплатный</span>
                      </div>
                    </VTimelineItem>
                    <VTimelineItem
                      v-if="row.planPrice !== 0"
                      size="x-small"
                      fill-dot
                    >
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-credit-card"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Ограничение товаров:
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Оплата
                        </span>
                        <span>через 6 дней</span>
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
                              icon="tabler-forbid-2"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Ограничение товаров по тарифу<br>которые на продаже
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Товары (на продаже)
                        </span>
                        0 из {{ row.planProductLimit }}
                      </div>
                    </VTimelineItem>
                    <VTimelineItem
                      v-if="row.cities"
                      size="x-small"
                      fill-dot
                    >
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-building"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            На основе этого города, бот будет менять цены в остальных городах
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Основной город
                        </span>
                        <div>
                          {{ row.cities[0].city.cityName }} <a class="text-link text-caption">(изменить)</a>
                        </div>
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
                              icon="tabler-map-pin"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Бот будет демпинговать наперед и удерживать позицию
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Города
                        </span>
                        <div v-if="row.cities">
                          {{ row.cities.length }} из 2 <a class="text-link text-caption">(открыть)</a>
                        </div>
                        <div
                          v-else
                          class="text-disabled"
                        >
                          отсутствуют
                        </div>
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
                              icon="tabler-square-dot"
                              color="secondary"
                            />
                          </VAvatar>
                          <VTooltip
                            location="top"
                            transition="scale-transition"
                            activator="parent"
                          >
                            Бот будет демпинговать наперед и удерживать позицию
                          </VTooltip>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Точки продаж
                        </span>
                        <div v-if="row.cities">
                          <a class="text-link">{{ row.cities.length }} шт</a>
                        </div>
                        <div
                          v-else
                          class="text-disabled"
                        >
                          отсутствуют
                        </div>
                      </div>
                    </VTimelineItem>
                  </VTimeline>
                </VCardText>
              </div>
            </div>
          </div>
        </VCard>
      </VCol>
    </VRow>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="`${'Удалить KASPI магазин'}?`"
      additional-msg="Хорошо подумайте, удаление необратимо!"
      additional-color="error"
      @confirm="deleteConfirm"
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

