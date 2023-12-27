<script lang="ts" setup>
import type { ProductVisibleElements } from '@/views/trade/product/types'
import ProductTradeCity from '@/views/trade/product/components/trade/ProductTradeCity.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

interface Shop {
  name: string
  color: string
  sku: string
  minusPercentMargin: number
  discountCommission: number
  useMarginDelivery: boolean
  customDeliveryPrice: number
  botUp: boolean
  allowedPreOrder?: boolean
  externalAuthStatus: boolean
  cities: object[]
  shopProductCityCount: number
  offerStatus: boolean
  updated: number
}

interface Props {
  indexProduct: number
  shops: Shop[]
  commission?: number
  deliveryPrice?: number
  moduleVisibleElements: ProductVisibleElements
}

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const isMoreCities = ref(false)

interface Emit {
  (e: 'fetchMoreCities', payload: any): void
  (e: 'cityStats', payload: any): void
}

const openMoreCities = (indexShop: number) => {
  isMoreCities.value = !isMoreCities.value
  emit('fetchMoreCities', { indexProduct: props.indexProduct, indexShop })
}

const resolveStatus = (offerStatus: boolean) => {
  if (offerStatus)
    return { text: 'На продаже', color: 'success' }

  return { text: 'Снят с продажи', color: 'error' }
}

const clickCityStats = (data: { cityName: string; cityId: string }) => {
  emit('cityStats', data)
}
</script>

<template>
  <div>
    <VDivider />
    <VTable class="table-compact text-no-wrap">
      <!-- 👉 table head -->
      <thead>
        <tr>
          <th
            scope="col"
            style="width:8%;"
          >
            Город / место
          </th>
          <th
            v-if="props.moduleVisibleElements.leftover"
            scope="col"
            style="width:10%;"
          >
            Остатки / Поставщики
          </th>
          <th
            scope="col"
            style="width:10%;"
          >
            <div class="d-flex gap-1">
              <span>Цена 1 место</span>
              <div v-if="props.moduleVisibleElements.preOrder">
                <span>/</span>
                <span> предзаказ</span>
              </div>
            </div>
          </th>
          <th
            v-if="props.moduleVisibleElements.provPrice"
            scope="col"
            style="width:10%;"
          >
            <div>
              Опт.цена
              <VTooltip
                location="top"
                transition="scale-transition"
                activator="parent"
              >
                <span>Оптовая цена - за которую Вы покупаете товар<br>Укажите опт.цену, чтобы видеть маржу</span>
              </VTooltip>
            </div>
          </th>
          <th
            scope="col"
            style="width:16%;"
          >
            <div class="d-flex gap-1">
              <span>Цена</span>
              <div v-if="props.moduleVisibleElements.margin">
                <span>/</span>
                <span> маржа</span>
              </div>
            </div>
          </th>
          <th
            scope="col"
            style="width:16%;"
          >
            <div class="d-flex gap-1">
              <span>Мин.цена</span>
              <VTooltip
                location="top"
                transition="scale-transition"
                activator="parent"
              >
                <span>Минимальная цена - ниже которой бот не опустит цену<br>Маржа - чистая прибыль с учетом комиссии KASPI</span>
              </VTooltip>
              <div v-if="props.moduleVisibleElements.margin">
                <span>/</span>
                <span> маржа</span>
              </div>
            </div>
          </th>
          <th
            v-if="props.moduleVisibleElements.maxPrice"
            scope="col"
            style="width:10%;"
          >
            <div>
              Макс.цена
              <VTooltip
                location="top"
                transition="scale-transition"
                activator="parent"
              >
                <span>Максимальная цена - выше которой, бот не поднимет цену<br>Также если Вы продаете товар одни, бот поставит макс.цену</span>
              </VTooltip>
            </div>
          </th>
          <th
            v-if="props.moduleVisibleElements.pickups"
            scope="col"
            style="width:20%;"
          >
            Точки продаж
          </th>
          <th
            scope="col"
            style="width:10%;"
          >
            <div class="d-flex gap-1">
              <span> Подн.цены</span>
              <div v-if="props.moduleVisibleElements.rrc">
                <span>/</span>
                <span> РРЦ</span>
              </div>
              <div v-if="props.moduleVisibleElements.step">
                <span>/</span>
                <span> Шаг</span>
              </div>
            </div>
          </th>
        </tr>
      </thead>
      <tbody
        v-for="(shop, indexShop) in props.shops"
        :key="indexShop"
      >
        <tr
          class="tr-shop"
        >
          <td
            class="text-subtitle-2"
            :style=" shop.color !== 'default' ? `color: ${shop.color}` : `unset`"
          >
            <div
              class="shop-name text-right"
              :title=" shop.name"
            >
              {{ shop.name }}
            </div>
          </td>
          <td
            colspan="8"
            class="text-sm"
          >
            <div class="d-flex align-center gap-3">
              <div
                style="max-width:400px;"
                class="text-wrap"
              >
                {{ shop.sku }}
              </div>
              <span>/</span>
              <SwitchEditable
                v-if="shop.useXml"
                v-model:value="shop.offerStatus"
                disabled-color="error"
                field="offerStatus"
                disabled-text="Снят с продажи"
                enabled-text="На продаже"
                api="shop-product-set/change-offer-status"
                :payload="{ id: shop.id }"
              />
              <span
                v-else
                :class="`text-${resolveStatus(shop.offerStatus).color}`"
              >{{ resolveStatus(shop.offerStatus).text }}</span>
              <span>/</span>
              <div class="d-flex gap-1 text-secondary">
                <span>Синхр:</span>
                <DateFormat :date="shop.updated" />
              </div>
              <span v-if="props.commission && shop.discountCommission > 0">/</span>
              <div v-if="props.commission && shop.discountCommission > 0">
                Комиссия: {{ props.commission - shop.discountCommission }}%
              </div>
              <span v-if="shop.customDeliveryPrice && shop.customDeliveryPrice > 0">/</span>
              <div v-if="shop.customDeliveryPrice && shop.customDeliveryPrice > 0">
                Доставка: {{ shop.customDeliveryPrice }} ₸
              </div>
            </div>
          </td>
        </tr>
        <ProductTradeCity
          v-for="(city, indexCity) in shop.cities"
          :key="indexCity"
          :index="indexCity"
          :city="city"
          :minus-percent-margin="shop.minusPercentMargin"
          :use-margin-delivery="shop.useMarginDelivery"
          :commission="props.commission - shop.discountCommission"
          :delivery-price="shop.customDeliveryPrice > 0 ? shop.customDeliveryPrice : props.deliveryPrice"
          :allowed-pre-order="shop.allowedPreOrder"
          :bot-up="shop.botUp"
          :offer-status="shop.offerStatus"
          :use-xml="shop.useXml"
          :module-visible-elements="props.moduleVisibleElements"
          :is-more-cities="isMoreCities"
          @city-stats="clickCityStats"
        />
        <tr v-if="shop.shopProductCityCount > 3">
          <td
            colspan="10"
            class="pa-1"
            style="height:42px"
          >
            <div class="d-flex justify-center">
              <div
                class="text-warning d-flex align-center gap-1 cursor-pointer"
                @click="openMoreCities(indexShop)"
              >
                <VIcon :icon="!isMoreCities ? `tabler-chevrons-down` : `tabler-chevrons-up`" />
                {{ !isMoreCities ? 'Раскрыть список городов' : 'Скрыть' }}
              </div>
            </div>
          </td>
        </tr>
      </tbody>
    </VTable>
  </div>
</template>
