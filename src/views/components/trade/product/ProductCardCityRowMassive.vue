<script setup lang="ts">
import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import type ITradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import type IPoint from '@/entities/trade/shop/product/city/IPoint'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import MarginSpan from '@/views/components/editable/MarginSpan.vue'
import { modifyCommission, resolvePosition } from '@/views/trade/product/consts'
import formatUtils from '@/shared/format.utils'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'

const props = defineProps<{
  product: ITradeShopProduct
  isRest?: boolean
}>()

const emit = defineEmits<{
  (e: 'onPointIsAvailableChange', value: boolean): void
}>()

const store = useTradeProductStore()

const handleChange = (key: string, value: string | boolean, data: any) => {
  if (props.isRest) store.updateAllRestCityKey(props.product.id, key, value)
  else store.updateAllCityKey(props.product.id, key, value)
}

const handlePointsChange = (shopProductId: number, isAvailable: boolean) => {
  store.updateAllCityPoints(shopProductId, isAvailable)
}

const getCityValueByKey = (key: string) => {
  let lastValue = -1
  for (const productCity of props.product.cities) {
    if (lastValue == -1) lastValue = productCity[key]
    else if (productCity[key] !== lastValue) return 0
  }

  return lastValue
}
</script>

<template>
  <div class="shopProduct__city__item">
    <VTooltip location="top" transition="scale-transition" activator="parent">
      {{ $t('pages.product.all-cities-tooltip') }}
    </VTooltip>
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.city-place') }}
    </div>
    <div class="d-flex align-center text-no-wrap">
      <span class="pr-1">
        {{ $t('pages.product.all-cities') }}
      </span>
    </div>
  </div>
  <div
    v-if="store.shopById(product.shopId)?.isUseXml || store.shopById(product.shopId)?.isSendPreorder"
    class="shopProduct__city__item"
  >
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.preorder') }}
    </div>
    <InputEditable
      :value="getCityValueByKey('preOrder')"
      available-zero
      append=" д"
      format="number"
      field="preOrder"
      :payload="{
        key: 'preOrder',
        shopId: product.shopId,
        productId: product.productId,
      }"
      api="shop/product/change-value-all-cities"
      @update:sended="
        (value, data) => handleChange('preOrder', value || '', data)
      "
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.first-place') }}
    </div>
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.purchase-price') }}
    </div>
    <InputEditable
      :value="getCityValueByKey('provPrice')"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="provPrice"
      :payload="{
        key: 'provPrice',
        shopId: product.shopId,
        productId: product.productId,
      }"
      api="shop/product/change-value-all-cities"
      @update:sended="
        (value, data) => handleChange('provPrice', value || '', data)
      "
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.price') }}
    </div>
    <div class="d-flex text-no-wrap">
      <InputEditable
        :value="getCityValueByKey('price')"
        not-visible-append-null
        append=" ₸"
        format="number"
        field="price"
        :payload="{
          key: 'price',
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="shop/product/change-value-all-cities"
        @update:sended="
          (value, data) => handleChange('price', value || '', data)
        "
      />
    </div>
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.min-price') }}
    </div>
    <div class="d-flex text-no-wrap">
      <InputEditable
        :canSendZero="true"
        :value="getCityValueByKey('minPrice')"
        not-visible-append-null
        append=" ₸"
        format="number"
        field="minPrice"
        :payload="{
          key: 'minPrice',
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="shop/product/change-value-all-cities"
        @update:sended="
          (value, data) => handleChange('minPrice', value || '', data)
        "
      />
    </div>
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.max-price') }}
    </div>
    <InputEditable
      :canSendZero="true"
      :value="getCityValueByKey('maxPrice')"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="maxPrice"
      :payload="{
        key: 'maxPrice',
        shopId: product.shopId,
        productId: product.productId,
      }"
      api="shop/product/change-value-all-cities"
      @update:sended="
        (value, data) => handleChange('maxPrice', value || '', data)
      "
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.step') }}
    </div>
    <InputEditable
      :value="getCityValueByKey('step')"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="step"
      :payload="{
        key: 'step',
        shopId: product.shopId,
        productId: product.productId,
      }"
      api="shop/product/change-value-all-cities"
      @update:sended="(value, data) => handleChange('step', value || '', data)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.shop-point') }}
    </div>
    <div class="">
      <SwitchEditable
        :value="true"
        field="value"
        :is-numeric="true"
        :payload="{
          shopId: product.shopId,
          productId: product.productId,
          isAvailable: true,
        }"
        api="shop/product/city/change-batch-availability"
        :enabled-text="$t('pages.common.enable')"
        enabled-color="success"
        @update:value="(value, data) => handlePointsChange(product.id, true)"
      />
      <SwitchEditable
        :value="true"
        field="value"
        :is-numeric="true"
        :payload="{
          shopId: product.shopId,
          productId: product.productId,
          isAvailable: false,
        }"
        api="shop/product/city/change-batch-availability"
        :enabled-text="$t('pages.common.disable')"
        enabled-color="error"
        @update:value="(value, data) => handlePointsChange(product.id, false)"
      />
    </div>
  </div>
  <div
    v-if="store.shopById(product.shopId)?.isOrdersFunctionOn"
    class="shopProduct__city__item"
  >
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.quantity') }}
    </div>
    <InputEditable
      :value="getCityValueByKey('quantity')"
      not-visible-append-null
      format="number"
      field="quantity"
      :payload="{
        key: 'quantity',
        shopId: product.shopId,
        productId: product.productId,
      }"
      api="shop/product/change-value-all-cities"
      @update:sended="
        (value, data) => handleChange('quantity', value || '', data)
      "
    />
  </div>
  <div
    v-if="product.isBotEnabled"
    class="shopProduct__city__item item__no-border-bottom"
    style="line-height: 1.2"
  >
    <div v-if="store.shopById(product.shopId)?.isBotDown" class="d-flex gap-1">
      <SwitchEditable
        :value="getCityValueByKey('isDownPrice')"
        field="value"
        :is-numeric="true"
        :payload="{
          key: 'isDownPrice',
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="shop/product/change-value-all-cities"
        :enabled-text="$t('pages.product.bot.price-low')"
        :disabled-text="$t('pages.product.bot.price-low')"
        disabled-color="disabled"
        @update:value="
          (value, data) => handleChange('isDownPrice', value, data)
        "
      />
    </div>
    <div v-else class="text-caption text-warning">
      {{ $t('pages.product.bot.price-low-off') }}
    </div>
    <div v-if="store.shopById(product.shopId)?.isBotUp" class="d-flex gap-1">
      <SwitchEditable
        :value="getCityValueByKey('isUpPrice')"
        field="value"
        :is-numeric="true"
        :payload="{
          key: 'isUpPrice',
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="shop/product/change-value-all-cities"
        :enabled-text="$t('pages.product.bot.price-up')"
        :disabled-text="$t('pages.product.bot.price-up')"
        disabled-color="disabled"
        @update:value="(value, data) => handleChange('isUpPrice', value, data)"
      />
    </div>
    <div v-else class="text-caption text-warning">
      {{ $t('pages.product.bot.price-up-off') }}
    </div>
  </div>

  <div
    v-else
    class="shopProduct__city__item item__no-border-bottom text-disabled"
  >
    Бот отключен
  </div>
</template>
