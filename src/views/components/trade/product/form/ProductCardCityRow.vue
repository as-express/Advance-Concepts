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
  productCity: IProductCity
  indexProductCity: number
  product: ITradeShopProduct
  isUseXml: boolean
}>()

const emit = defineEmits<{
  (e: 'onPointIsAvailableChange', value: boolean): void
}>()

const store = useTradeProductStore()
const points = ref<IPoint[]>([...props.productCity.points])
const { formatNumber } = formatUtils()

const handleChange = (
  key: string,
  value: string | number | boolean,
  data?: any,
) => {
  const isDummy = !props.productCity.id || props.productCity.id === 0

  const tempObj: IProductCity =
    isDummy && data ? data.entity : { ...props.productCity, [key]: value }

  if (isDummy && data) store.setFromNewProductCity(props.product.id, tempObj, data.entity)
  else store.updateProductCity(props.product.id, tempObj)
}

const handleOpenDetourInfo = () => {
  store.openDetourInfo(
    props.product.shopId,
    props.product.productId,
    props.productCity.cityId,
    props.productCity.cityName,
  )
}
</script>

<template>
  <div class="shopProduct__city__item text-xs">
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.city-place") }}</div>
    <div class="d-flex align-center text-no-wrap">
      <span class="pr-1 text-link" @click="handleOpenDetourInfo">
        {{ props.productCity.cityName }}
      </span>
    </div>
  </div>
  <div
    v-if="props.isUseXml"
    class="shopProduct__city__item text-xs"
  >
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.preorder") }}</div>
    <InputEditable
      :value="props.productCity.preOrder"
      available-zero
      append=" д"
      format="number"
      field="preOrder"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('preOrder', value || '', data)"
    />
  </div>
  <div class="shopProduct__city__item text-xs">
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.purchase-price") }}</div>
    <InputEditable
      :value="props.productCity.provPrice"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="provPrice"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('provPrice', value || '', data)"
    />
  </div>
  <div class="shopProduct__city__item text-xs">
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.price") }}</div>
    <div class="d-flex text-no-wrap">
      <div
        v-if="!store.shopById(product.shopId)"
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
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="(value, data) => handleChange('price', value || false, data)"
      />
      <div v-if="props.productCity.provPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.price"
          :prov-price="props.productCity.provPrice"
          :commission="
            modifyCommission(
              product?.isPromo ?
                product?.commissionPromo :
                product?.commission, store.shopById(product.shopId)?.discountCommission || 0)
            || 0
          "
          :delivery-price="product?.deliveryPrice + (store.shopById(product.shopId)?.intercityDeliveryPrice || 0) || 0"
          :minus-percent-margin="store.shopById(product.shopId)?.minusPercentMargin || 0"
          :use-margin-delivery="store.shopById(product.shopId)?.isUseMarginDelivery || false"
        />
      </div>
    </div>
  </div>
  <div class="shopProduct__city__item text-xs">
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.min-price-margin") }}</div>
    <div class="d-flex text-no-wrap">
      <InputEditable
        :value="props.productCity.minPrice"
        not-visible-append-null
        append=" ₸"
        format="number"
        field="minPrice"
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="(value, data) => handleChange('minPrice', value || '', data)"
      />
      <div v-if="props.productCity.provPrice && props.productCity.minPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.minPrice"
          :prov-price="props.productCity.provPrice"
          :commission="
            modifyCommission(
              product?.isPromo ? product?.commissionPromo : product?.commission,
              store.shopById(product.shopId)?.discountCommission || 0,
            )
          "
          :delivery-price="product?.deliveryPrice + (store.shopById(product.shopId)?.intercityDeliveryPrice || 0) || 0"
          :minus-percent-margin="store.shopById(product.shopId)?.minusPercentMargin || 0"
          :use-margin-delivery="store.shopById(product.shopId)?.isUseMarginDelivery || false"
        />
      </div>
    </div>
  </div>
  <div class="shopProduct__city__item text-xs">
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.max-price-margin") }}</div>
    <InputEditable
      :value="props.productCity.maxPrice"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="maxPrice"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('maxPrice', value || '', data)"
    />
  </div>
  <div class="shopProduct__city__item text-xs">
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.step") }}</div>
    <InputEditable
      :value="props.productCity.step"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="step"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('step', value || '', data)"
    />
  </div>
  <div class="shopProduct__city__item text-xs">
    <div class="shopProduct__mobLabel text-disabled">{{ $t("pages.product.shop-point") }}</div>
    <div v-if="points" class="d-flex flex-wrap gap-3 justify-start">
      <div
        v-for="(point, indexPoint) in points"
        :key="indexPoint"
        class="text-no-wrap d-flex gap-1"
      >
        <SwitchEditable
          v-if="store.shopById(product.shopId)"
          v-model:value="point.isAvailable"
          :enabled-text="point.name"
          :disabled-text="point.name"
          field="isAvailable"
          :payload="{
            id: point?.id,
            shopId: product.shopId,
            productId: product.productId,
            parentCityId: productCity.id,
            pointId: point.pointId,
          }"
        />
        <span
          v-else
          :class="`text-${store.resolveOfferStatus(point.isAvailable).color}`"
        >
          {{ point.name }}
        </span>
      </div>
    </div>
  </div>
</template>
