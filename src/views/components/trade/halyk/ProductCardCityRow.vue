<script setup lang="ts">
import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import type IHalykTradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import type IPoint from '@/entities/trade/shop/product/city/IPoint'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import MarginSpan from '@/views/components/editable/halyk/MarginSpan.vue'
import { modifyCommission, resolvePosition } from '@/views/trade/product/consts'
import formatUtils from '@/shared/format.utils'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import CityPointsModal from '@/views/trade/product/components/modal/halyk/CityPointsModal.vue'

const props = defineProps<{
  productCity: IProductCity
  indexProductCity: number
  product: IHalykTradeShopProduct
  isRestProduct: boolean
}>()

const emit = defineEmits<{
  (e: 'onPointIsAvailableChange', value: boolean): void
}>()

const store = useTradeProductStore()
const points = ref<IPoint[]>([...props.productCity.points])
const { formatNumber } = formatUtils()
const isCityPointsModalOpen = ref(false)
const modalPoints = ref<{
  points: IPoint[]
  cityName: string
  productName: string
  parentCityId: number
  shopId: number
  productId: string
}>()

const handleChange = (
  key: string,
  value: string | number | boolean,
  data?: any,
) => {
  const isDummy = !props.productCity.id || props.productCity.id === 0
  const tempObj: IProductCity =
    isDummy && data ? data.entity : { ...props.productCity, [key]: value }

  if (isDummy && data)
    !props.isRestProduct
      ? store.setFromNewProductCity(props.product.id, tempObj, data.entity)
      : store.setFromNewRestProductCity(props.product.id, tempObj, data.entity)
  else
    !props.isRestProduct
      ? store.updateProductCity(props.product.id, tempObj)
      : store.updateRestProductCity(props.product.id, tempObj)
}

const handleOpenDetourInfo = () => {
  store.halykOpenDetourInfo(
    props.product.shopId,
    props.product.productId,
    props.productCity.cityId,
    props.productCity.cityName,
  )
}

const openCityPointsModal = (
  points: IPoint[],
  cityName: string,
  productName: string,
) => {
  modalPoints.value = {
    points: points,
    cityName: cityName,
    productName: productName,
    productId: props.product.productId,
    parentCityId: props.product.id,
    shopId: props.product.shopId,
  }
  isCityPointsModalOpen.value = true
}
</script>

<template>
  <div class="shopProduct__city__item">
    <CityPointsModal
      v-if="isCityPointsModalOpen"
      :city-name="modalPoints?.cityName"
      :product-name="modalPoints?.productName"
      :points="modalPoints?.points"
      :shop-id="modalPoints?.shopId"
      :parent-city-id="modalPoints?.parentCityId"
      :product-id="modalPoints?.productId"
      @close="isCityPointsModalOpen = false"
    />
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.city-place') }}
    </div>
    <div class="d-flex align-center text-no-wrap">
      <span class="pr-1 text-link" @click="handleOpenDetourInfo">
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
  <div
    v-if="store.shopById(product.shopId)?.isUseXml"
    class="shopProduct__city__item"
  >
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.preorder') }}
    </div>
    <InputEditable
      :value="props.productCity.preOrder"
      available-zero
      append=" д"
      format="number"
      field="preOrder"
      api="halyk/shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="
        (value, data) => handleChange('preOrder', value || '', data)
      "
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.first-place') }}
    </div>
    {{
      props.productCity.firstPrice
        ? `${formatNumber(props.productCity.firstPrice)} ₸`
        : '?'
    }}
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.purchase-price') }}
    </div>
    <InputEditable
      :value="props.productCity.provPrice"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="provPrice"
      api="halyk/shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="
        (value, data) => handleChange('provPrice', value || '', data)
      "
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.price-margin') }}
    </div>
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
        api="halyk/shop/product/city/create-or-update"
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="
          (value, data) => handleChange('price', value || false, data)
        "
      />
      <div v-if="props.productCity.provPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.price"
          :prov-price="props.productCity.provPrice"
          :installment-or-loan-period="
            product.installmentOrLoanPeriod ||
            store.shopById(product.shopId)?.installmentOrLoanPeriod
          "
          :payment-type="
            product.paymentType || store.shopById(product.shopId)?.paymentType
          "
          :commission="product.commission"
          :delivery-price="
            product.commission?.deliveryPriceIntercity +
              (store.shopById(product.shopId)?.intercityDeliveryPrice || 0) || 0
          "
          :minus-percent-margin="
            store.shopById(product.shopId)?.minusPercentMargin || 0
          "
          :use-margin-delivery="
            store.shopById(product.shopId)?.isUseMarginDelivery || false
          "
        />
      </div>
    </div>
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.min-price-margin') }}
    </div>
    <div class="d-flex text-no-wrap">
      <InputEditable
        :value="props.productCity.minPrice"
        not-visible-append-null
        append=" ₸"
        format="number"
        field="minPrice"
        api="halyk/shop/product/city/create-or-update"
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="
          (value, data) => handleChange('minPrice', value || '', data)
        "
      />
      <div v-if="props.productCity.provPrice && props.productCity.minPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.minPrice"
          :prov-price="props.productCity.provPrice"
          :installment-or-loan-period="
            product.installmentOrLoanPeriod ||
            store.shopById(product.shopId)?.installmentOrLoanPeriod
          "
          :payment-type="
            product.paymentType || store.shopById(product.shopId)?.paymentType
          "
          :commission="product.commission"
          :delivery-price="
            product.commission?.deliveryPriceIntercity +
              (store.shopById(product.shopId)?.intercityDeliveryPrice || 0) || 0
          "
          :minus-percent-margin="
            store.shopById(product.shopId)?.minusPercentMargin || 0
          "
          :use-margin-delivery="
            store.shopById(product.shopId)?.isUseMarginDelivery || false
          "
        />
      </div>
    </div>
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.max-price') }}
    </div>
    <InputEditable
      :value="props.productCity.maxPrice"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="maxPrice"
      api="halyk/shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="
        (value, data) => handleChange('maxPrice', value || '', data)
      "
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.step') }}
    </div>
    <InputEditable
      :value="props.productCity.step"
      not-visible-append-null
      append=" ₸"
      format="number"
      field="step"
      api="halyk/shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('step', value || '', data)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.shop-point') }}
    </div>
    <div v-if="points" class="d-flex flex-wrap gap-3 justify-start">
      <!-- <div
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
          api="halyk/shop/product/city/change-available-point"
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
      </div> -->
      <span
        @click="
          openCityPointsModal(points, productCity.cityName, product.productName)
        "
        class="text-info cursor-pointer"
      >
        {{ $t('pages.common.open') }}
      </span>
    </div>
    <div v-else class="text-secondary">Отсутствуют</div>
  </div>
  <div
    v-if="store.shopById(product.shopId).isOrdersFunctionOn"
    class="shopProduct__city__item"
  >
    <div class="shopProduct__mobLabel text-disabled">
      {{ $t('pages.product.quantity') }}
    </div>
    <InputEditable
      :value="props.productCity.quantity"
      not-visible-append-null
      format="number"
      field="quantity"
      api="halyk/shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="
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
        :value="props.productCity.isDownPrice"
        field="isDownPrice"
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="halyk/shop/product/city/create-or-update"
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
        :value="props.productCity.isUpPrice"
        field="isUpPrice"
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        api="halyk/shop/product/city/create-or-update"
        :enabled-text="$t('pages.product.bot.price-up')"
        :disabled-text="$t('pages.product.bot.price-up')"
        disabled-color="disabled"
        @update:value="(value, data) => handleChange('isUpPrice', value, data)"
      />
    </div>
    <div v-else class="text-caption text-warning">
      {{ $t('pages.product.bot.price-up-off') }}
    </div>

    <!-- <VBtn
      class="deleteShop"
      size="x-small"
      color="error"
      @click="delShopProductWindow(props.product.shopId, props.product.sku)"
    >
      <v-icon>mdi-delete</v-icon>
    </VBtn> -->
  </div>

  <div
    v-else
    class="shopProduct__city__item item__no-border-bottom text-disabled"
  >
    Бот отключен
  </div>
</template>
