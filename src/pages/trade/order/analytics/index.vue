<script setup lang="ts">
import WidgetOrderStat from '@/views/dashboard/widgets/WidgetOrderStat.vue'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import formatUtils from '@/plugins/format.utils'
import OrderAnalyticsProduct from '@/views/trade/order/analytics/OrderAnalyticsProduct.vue'

const { formatNumber } = formatUtils()

const activePeriod = ref(0)
const activeShop = ref(0)
const period = ['today', 'yesterday', 'week', 'month']

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(true)
const isPreloaderShops = ref(true)

const stats = ref({
  totalCount: 0,
  totalTurnover: 0,
  completedCount: 0,
  averageCount: 0,
  cancelledCount: 0,
  returnedCount: 0,
  averagePrice: 0,
})

const shops = ref([])
const topProducts = ref([])
const topReturned = ref([])
const topCancelled = ref([])
const schedule = ref([])

const fetchShops = async () => {
  isPreloaderShops.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop/get-list-compact', {
    shopTypeId: 'kaspi',
  })

  if (requestStatus)
    shops.value = data.list

  isPreloaderShops.value = false
}

fetchShops()

const fetchStats = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('order-analytics/get', {
    shopId: activeShop.value === 0 ? 0 : shops.value[activeShop.value - 1].id,
    period: period[activePeriod.value],
  })

  if (requestStatus) {
    stats.value = data.stats
    topProducts.value = data.topProducts
    topReturned.value = data.topReturned
    topCancelled.value = data.topCancelled
    schedule.value = data.schedule
  }

  isPreloader.value = false
}

watchEffect(fetchStats)
</script>

<template>
  <section>
    <VRow>
      <VCol
        cols="12"
        md="12"
      >
        <h1>Статистика продаж</h1>
      </VCol>
      <VCol
        cols="12"
        md="12"
        class="pb-0"
      >
        <div class="d-flex flex-wrap gap-8">
          <div class="text-secondary">
            <div class="mb-2">
              Магазин ({{ shops.length }})
            </div>
            <div v-if="!isPreloaderShops">
              <VBtnToggle
                v-model="activeShop"
                mandatory
                divided
                color="primary"
                variant="outlined"
              >
                <VBtn
                  size="small"
                  style="height:30px"
                >
                  Все
                </VBtn>
                <VBtn
                  v-for="(shop, key) in shops"
                  :key="key"
                  size="small"
                  style="height:30px"
                >
                  {{ shop.name }}
                </VBtn>
              </VBtnToggle>
            </div>
            <div
              v-else
              class="pr-4 pb-2"
            >
              <VProgressLinear
                style="min-width:200px"
                indeterminate
                color="info"
                height="20"
              />
            </div>
          </div>
          <div>
            <div class="mb-2 text-secondary">
              Период
            </div>
            <div v-if="!isPreloaderShops">
              <VBtnToggle
                v-model="activePeriod"
                mandatory
                divided
                color="primary"
                variant="outlined"
              >
                <VBtn
                  size="small"
                  style="height:30px"
                >
                  Сегодня
                </VBtn>
                <VBtn
                  size="small"
                  style="height:30px"
                >
                  Вчера
                </VBtn>
                <VBtn
                  size="small"
                  style="height:30px"
                >
                  Неделя
                </VBtn>
                <VBtn
                  size="small"
                  style="height:30px"
                >
                  Месяц
                </VBtn>
              </VBtnToggle>
            </div>
            <div
              v-else
              class="pr-4 pb-2"
            >
              <VProgressLinear
                style="min-width:200px"
                indeterminate
                color="info"
                height="20"
              />
            </div>
          </div>
        </div>
      </VCol>
    </VRow>
    <VRow v-if="!isPreloaderShops">
      <VCol
        cols="12"
        md="4"
      >
        <VRow>
          <VCol
            cols="12"
            md="12"
          >
            <VCard title="Показатели продаж">
              <VCardText>
                <div v-if="!isPreloader">
                  <VTimeline
                    align="start"
                    justify="center"
                    truncate-line="both"
                    density="compact"
                  >
                    <VTimelineItem
                      v-if="1 === 2"
                      size="x-small"
                      fill-dot
                    >
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-cash"
                              color="secondary"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Прибыль
                        </span>
                        <span>38 000 ₸</span>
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
                              icon="tabler-premium-rights"
                              color="secondary"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Оборот
                        </span>
                        <span>{{ formatNumber(stats.totalTurnover) }} ₸</span>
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
                              icon="tabler-device-tablet-check"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Средний чек
                        </span>
                        <span>{{ formatNumber(stats.averagePrice) }} ₸</span>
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
                              icon="tabler-list-details"
                              color="secondary"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2">
                        <span class="font-weight-regular">
                          Всего заказов
                        </span>
                        <span>{{ stats.totalCount }}</span>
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
                              icon="tabler-shopping-cart-plus"
                              color="success"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2 text-success">
                        <span class="font-weight-regular">
                          Продажи
                        </span>
                        <span>{{ stats.completedCount }}</span>
                      </div>
                    </VTimelineItem>
                    <VTimelineItem
                      v-if="1 === 2"
                      size="x-small"
                      fill-dot
                    >
                      <template #icon>
                        <div class="v-timeline-avatar-wrapper rounded-circle">
                          <VAvatar size="x-small">
                            <VIcon
                              size="16"
                              icon="tabler-shopping-cart-plus"
                              color="secondary"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2 text-secondary">
                        <span class="font-weight-regular">
                          Среднее кол-во в день
                        </span>
                        <span>{{ stats.averageCount ? stats.averageCount : 0 }}</span>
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
                              icon="tabler-x"
                              color="warning"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2 text-warning">
                        <span class="font-weight-regular">
                          Отмены
                        </span>
                        <span>{{ stats.cancelledCount }}</span>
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
                              icon="tabler-arrow-back-up"
                              color="error"
                            />
                          </VAvatar>
                        </div>
                      </template>

                      <div class="d-flex justify-space-between text-subtitle-2 text-error">
                        <span class="font-weight-regular">
                          Возвраты
                        </span>
                        <span>{{ stats.returnedCount }}</span>
                      </div>
                    </VTimelineItem>
                  </VTimeline>
                </div>
                <PreloaderCircular v-else />
              </VCardText>
            </VCard>
          </VCol>
          <VCol
            cols="12"
            md="12"
          >
            <VCard :title="`Самые продаваемые товары (${topProducts.length})`">
              <VCardText>
                <div v-if="!isPreloader && topProducts.length">
                  <div
                    v-for="(product, key) in topProducts"
                    :key="key"
                  >
                    <VDivider
                      v-if="key !== 0"
                      class="mt-3 mb-3"
                    />
                    <OrderAnalyticsProduct
                      :product-id="product.productId"
                      :name="product.name"
                      :total-sum="product.totalSum"
                      :thumbnail-url="product.thumbnailUrl"
                      :total="product.totalSales"
                      total-text="Продажи"
                    />
                  </div>
                </div>
                <PreloaderCircular v-else-if="isPreloader" />
                <div
                  v-else
                  class="text-secondary"
                >
                  Товары не найдены
                </div>
              </VCardText>
            </VCard>
          </VCol>
        </VRow>
      </VCol>
      <VCol
        cols="12"
        md="8"
      >
        <VRow>
          <VCol
            cols="12"
            md="12"
          >
            <VCard title="Статистика">
              <WidgetOrderStat
                v-if="!isPreloader"
                :data="schedule"
                :period="period[activePeriod]"
              />
            </VCard>
          </VCol>
          <VCol
            cols="12"
            md="6"
          >
            <VRow>
              <VCol
                cols="12"
                md="12"
              >
                <VCard :title="`ТОП отмены (${topCancelled.length})`">
                  <VCardText>
                    <div v-if="!isPreloader && topCancelled.length">
                      <div
                        v-for="(product, key) in topCancelled"
                        :key="key"
                      >
                        <VDivider
                          v-if="key !== 0"
                          class="mt-3 mb-3"
                        />
                        <OrderAnalyticsProduct
                          :product-id="product.productId"
                          :name="product.name"
                          :thumbnail-url="product.thumbnailUrl"
                          :total="product.totalSales"
                          total-text="Отмены"
                        />
                      </div>
                    </div>
                    <PreloaderCircular v-else-if="isPreloader" />
                    <div
                      v-else
                      class="text-secondary"
                    >
                      Товары не найдены
                    </div>
                  </VCardText>
                </VCard>
              </VCol>
              <VCol
                v-if="1 === 2"
                cols="12"
                md="12"
              >
                <VCard title="Низкомаржинальные товары">
                  <VCardText>
                    <div v-if="!isPreloader">
                      <div>
                        <div class="d-flex align-center">
                          <TableAvatar
                            :use-cdn="false"
                            img="https://resources.cdn-kaspi.kz/img/m/p/h35/hfa/68769784659998.jpg?format=preview-small"
                            rounded="sm"
                          />
                          <div class="text-sm">
                            <div class="order-product-name">
                              <a
                                class="text-link"
                                target="_blank"
                              >Таблетница 4 отделения</a>
                            </div>
                            <div class="mt-1 text-standart-theme">
                              asd
                            </div>
                          </div>
                        </div>
                        <VDivider
                          class="mt-2 mb-2"
                        />
                        <div class="d-flex align-center">
                          <TableAvatar
                            :use-cdn="false"
                            img="https://resources.cdn-kaspi.kz/img/m/p/h35/hfa/68769784659998.jpg?format=preview-small"
                            rounded="sm"
                          />
                          <div class="text-sm">
                            <div class="order-product-name">
                              <a
                                class="text-link"
                                target="_blank"
                              >Таблетница 4 отделения</a>
                            </div>
                            <div class="mt-1 text-standart-theme">
                              asd
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <PreloaderCircular v-else />
                  </VCardText>
                </VCard>
              </VCol>
            </VRow>
          </VCol>
          <VCol
            cols="12"
            md="6"
          >
            <VRow>
              <VCol
                cols="12"
                md="12"
              >
                <VCard :title="`ТОП возвраты (${topReturned.length})`">
                  <VCardText>
                    <div v-if="!isPreloader && topReturned.length">
                      <div
                        v-for="(product, key) in topReturned"
                        :key="key"
                      >
                        <VDivider
                          v-if="key !== 0"
                          class="mt-3 mb-3"
                        />
                        <OrderAnalyticsProduct
                          :product-id="product.productId"
                          :name="product.name"
                          :thumbnail-url="product.thumbnailUrl"
                          :total="product.totalSales"
                          total-text="Возвраты"
                        />
                      </div>
                    </div>
                    <PreloaderCircular v-else-if="isPreloader" />
                    <div
                      v-else
                      class="text-secondary"
                    >
                      Товары не найдены
                    </div>
                  </VCardText>
                </VCard>
              </VCol>
              <VCol
                v-if="1 === 2"
                cols="12"
                md="12"
              >
                <VCard title="Маржинальные товары">
                  <VCardText>
                    <div v-if="!isPreloader">
                      <div>
                        <div class="d-flex align-center">
                          <TableAvatar
                            :use-cdn="false"
                            img="https://resources.cdn-kaspi.kz/img/m/p/h35/hfa/68769784659998.jpg?format=preview-small"
                            rounded="sm"
                          />
                          <div class="text-sm">
                            <div class="order-product-name">
                              <a
                                class="text-link"
                                target="_blank"
                              >Таблетница 4 отделения</a>
                            </div>
                            <div class="mt-1 text-standart-theme">
                              asd
                            </div>
                          </div>
                        </div>
                        <VDivider
                          class="mt-2 mb-2"
                        />
                        <div class="d-flex align-center">
                          <TableAvatar
                            :use-cdn="false"
                            img="https://resources.cdn-kaspi.kz/img/m/p/h35/hfa/68769784659998.jpg?format=preview-small"
                            rounded="sm"
                          />
                          <div class="text-sm">
                            <div class="order-product-name">
                              <a
                                class="text-link"
                                target="_blank"
                              >Таблетница 4 отделения</a>
                            </div>
                            <div class="mt-1 text-standart-theme">
                              asd
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <PreloaderCircular v-else />
                  </VCardText>
                </VCard>
              </VCol>
            </VRow>
          </VCol>
        </VRow>
      </VCol>
    </VRow>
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
.shopBlur {
  filter: blur(7px);
}
</style>

<route lang="yaml">
meta:
  action: KaspiShopForm
  subject: KaspiShop
</route>
