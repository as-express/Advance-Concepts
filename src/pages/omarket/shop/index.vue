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
import ShopPlanPassLimit from '@/views/trade/shop/ShopPlanPassLimit.vue'
import { API_URL } from '@/plugins/consts'
import ModuleDisabledView from '@/views/plan/ModuleDisabledView.vue'
import ShopFreezing from '@/views/trade/shop/ShopFreezing.vue'
import ShopBlocked from '@/views/trade/shop/ShopBlocked.vue'

const isConfirmDeleteDialogOpen = ref(false)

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

const fetchRows = async () => {
  preloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop-owner/get-list', {}, 'omarket')

  if (requestStatus) {
    const { list, total, pages } = data
    if (list) {
      rows.value = list
      totalPages.value = pages !== 0 ? pages : 1
      totalRows.value = total
    }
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
      v-if="totalRows === 0"
      class="justify-center h-100 align-center"
    >
      <div class="text-center mt-8">
        <img
          :src="shopNotFoundImage"
          height="200"
        >
        <h2 class="mt-2">
          Магазины OMARKET отсутствуют
        </h2>
        <h3>
          Но это легко исправить 😉
        </h3>
        <VBtn
          prepend-icon="tabler-plus"
          class="mt-6"
          variant="tonal"
          :to="{ name: 'omarket-shop-form-id', params: { id: 'new' } }"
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
              prepend-icon="tabler-plus"
              variant="outlined"
              color="success"
              :to="{ name: 'omarket-shop-form-id', params: { id: 'new' } }"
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
              <div>
                <div class="d-flex align-center">
                  <a
                    :href="`https://omarket.kz/search/?q=${row.name}&send=Y&r=Y&bySellers=Y&SUPPLIER_ID=${row.id}`"
                    target="_blank"
                    class="text-link font-weight-semibold"
                  >
                    {{ row.name }}
                  </a>
                </div>

                <div class="text-sm">
                  ID: {{ row.id }}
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
                  v-if="1 === 2"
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
                  v-if="1 === 2"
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
                          Статус
                        </span>
                        <SwitchEditable
                          v-model:value="row.status"
                          api="shop/update-field"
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
                <VCardText class="h-100">
                  <div class="font-weight-semibold">
                    Настройки бота
                  </div>
                  <div class="h-100 d-flex align-center justify-center text-secondary text-sm">
                    В разработке...
                  </div>
                </VCardText>
              </div>
              <VDivider vertical />
              <div class="shopConfig">
                <VCardText class="h-100">
                  <div class="font-weight-semibold">
                    Тарифы / Лимиты
                  </div>
                  <div class="h-100 d-flex align-center justify-center text-secondary text-sm">
                    В разработке...
                  </div>
                </VCardText>
              </div>
            </div>
          </div>
        </VCard>
      </VCol>
    </VRow>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDeleteDialogOpen"
      :confirmation-msg="`${'Удалить OMARKET магазин'}?`"
      additional-msg="Хорошо подумайте, удаление необратимо!<br>Будут удалены все товары, мин.цены и т.д"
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
  action: OmarketShopForm
  subject: OmarketShop
</route>

