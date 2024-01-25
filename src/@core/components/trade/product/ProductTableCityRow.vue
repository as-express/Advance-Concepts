<script setup lang="ts">
import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import type ITradeShopProductCity from '@/entities/trade/shop/product/city/ITradeShopProductCity'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import MarginSpan from '@/views/components/editable/MarginSpan.vue'
import { modifyCommission, resolvePosition } from '@/views/trade/product/consts'
import formatUtils from '@/plugins/format.utils'

const props = defineProps<{
  productCity: IProductCity
  indexProductCity: number
  product: ITradeShopProductCity
  selectedShop: any
}>()

const emit = defineEmits<{
  (e: 'onClickDetour', cityId: string, cityName: string): void
  (e: 'onChangeProductCity', productCity: IProductCity): void
  (e: 'onPointIsAvailableChange', value: boolean): void
}>()

const { formatNumber } = formatUtils()

const resolveOfferStatus = (status: boolean) => {
  if (status) return { text: 'На продаже', color: 'success' }

  return { text: 'Архив', color: 'secondary' }
}

const handleUpdate = (key: string, value: any) => {
  const tempObj: IProductCity = { ...props.productCity }

  tempObj[key] = value
  emit('onChangeProductCity', tempObj)
}

const handlePointIsAvailableChange = (value: boolean) =>
  emit('onPointIsAvailableChange', value)
</script>

<template>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Город / место</div>
    <div class="d-flex align-center text-no-wrap">
      <span
        class="pr-1 text-link"
        @click="
          emit(
            'onClickDetour',
            props.productCity.cityId,
            props.productCity.cityName
          )
        "
      >
        {{ props.productCity.cityName }}
      </span>
      <VChip
        v-if="product.isBotEnabled"
        size="x-small"
        :color="resolvePosition(props.productCity.pos)"
      >
        {{ props.productCity.pos ? props.productCity.pos : '?' }}
      </VChip>
    </div>
  </div>
  <div v-if="selectedShop.isUseXml" class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Предзаказ</div>
    <InputEditable
      :value="props.productCity.preOrder"
      available-zero
      append=" д"
      format="number"
      field="preOrder"
      api="shop/product/city/update"
      :payload="{
        id: props.productCity.id,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value) => handleUpdate('preOrder', value)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Цена 1 места</div>
    {{
      props.productCity.firstPrice
        ? `${formatNumber(props.productCity.firstPrice)} ₸`
        : '?'
    }}
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Закуп.цена</div>
    <InputEditable
      :value="props.productCity.provPrice"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="provPrice"
      api="shop/product/city/update"
      :payload="{
        id: props.productCity.id,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value) => handleUpdate('provPrice', value)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Цена</div>
    <div class="d-flex text-no-wrap">
      <div
        v-if="!selectedShop.isUseXml"
        :title="`${
          props.productCity.newPrice
            ? props.productCity.newPrice
            : props.productCity.price
        } ₸`"
      >
        {{ formatNumber(props.productCity.price) }} ₸
      </div>
      <InputEditable
        v-else
        :value="props.productCity.price"
        :title="`${
          props.productCity.newPrice
            ? props.productCity.newPrice
            : props.productCity.price
        } ₸`"
        not-visible-append-null
        append=" ₸"
        format="number"
        field="price"
        api="shop/product/city/update"
        :payload="{
          id: props.productCity.id,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="(value) => handleUpdate('price', value)"
      />
      <div v-if="props.productCity.provPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.price"
          :prov-price="props.productCity.provPrice"
          :commission="
            modifyCommission(
              product?.currentCommission,
              selectedShop.discountCommission,
            )
          "
          :delivery-price="0"
          :minus-percent-margin="selectedShop.minusPercentMargin"
          :use-margin-delivery="selectedShop.isUseMarginDelivery"
        />
      </div>
    </div>
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Мин.цена</div>
    <div class="d-flex text-no-wrap">
      <InputEditable
        :value="props.productCity.minPrice"
        not-visible-append-null
        append=" ₸"
        format="number"
        field="minPrice"
        api="shop/product/city/update"
        :payload="{
          id: props.productCity.id,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="(value) => handleUpdate('minPrice', value)"
      />
      <div v-if="props.productCity.provPrice && props.productCity.minPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.minPrice"
          :prov-price="props.productCity.provPrice"
          :commission="
            modifyCommission(
              product?.currentCommission,
              selectedShop.discountCommission,
            )
          "
          :delivery-price="product.deliveryPrice"
          :minus-percent-margin="selectedShop.minusPercentMargin"
          :use-margin-delivery="selectedShop.isUseMarginDelivery"
        />
      </div>
    </div>
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Макс.цена</div>
    <InputEditable
      :value="props.productCity.maxPrice"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="maxPrice"
      api="shop/product/city/update"
      :payload="{
        id: props.productCity.id,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value) => handleUpdate('maxPrice', value)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Шаг</div>
    <InputEditable
      :value="props.productCity.step"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="step"
      api="shop/product/city/update"
      :payload="{
        id: props.productCity.id,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value) => handleUpdate('step', value)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Точки продаж</div>
    <div
      v-if="props.productCity.points"
      class="d-flex flex-wrap gap-3 justify-start"
    >
      <div
        v-for="(point, indexPoint) in props.productCity.points"
        :key="indexPoint"
        class="text-no-wrap d-flex gap-1"
      >
        <SwitchEditable
          v-if="selectedShop.isUseXml"
          :value="point.isAvailable"
          :enabled-text="point.name"
          :disabled-text="point.name"
          field="isAvailable"
          api="shop/product/city/change-available-point"
          :payload="{
            id: point?.id,
            shopId: product.shopId,
            productId: product.productId,
            parentCityId: props.productCity.id,
            pointId: point.pointId,
          }"
          @update:value="(value) => handlePointIsAvailableChange(value)"
        />
        <span
          v-else
          :class="`text-${resolveOfferStatus(point.isAvailable).color}`"
        >
          {{ point.name }}
        </span>
      </div>
    </div>
    <div v-else class="text-secondary">Отсутствуют</div>
  </div>
  <div
    v-if="product.isBotEnabled"
    class="shopProduct__city__item item__no-border-bottom"
    style="line-height: 1.2"
  >
    <div v-if="selectedShop.isBotDown" class="d-flex gap-1">
      <SwitchEditable
        :value="props.productCity.isDownPrice"
        field="isDownPrice"
        :payload="{
          id: props.productCity.id,
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="shop/product/city/update"
        enabled-text="Пониж."
        disabled-text="Пониж."
        disabled-color="disabled"
        @update:value="(value) => handleUpdate('isDownPrice', value)"
      />
    </div>
    <div v-else class="text-caption text-warning">Понижение откл.</div>
    <div v-if="selectedShop.isBotUp" class="d-flex gap-1">
      <SwitchEditable
        :value="props.productCity.isUpPrice"
        field="isUpPrice"
        :payload="{
          id: props.productCity.id,
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="shop/product/city/update"
        enabled-text="Повыш."
        disabled-text="Повыш."
        disabled-color="disabled"
        @update:value="(value) => handleUpdate('isUpPrice', value)"
      />
    </div>
    <div v-else class="text-caption text-warning">Повышение откл.</div>
  </div>
  <div
    v-else
    class="shopProduct__city__item item__no-border-bottom text-disabled"
  >
    Бот отключен
  </div>
</template>
