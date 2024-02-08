<script setup lang="ts">
import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import type ITradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import type IPoint from '@/entities/trade/shop/product/city/IPoint'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import MarginSpan from '@/views/components/editable/MarginSpan.vue'
import { modifyCommission, resolvePosition } from '@/views/trade/product/consts'
import formatUtils from '@/plugins/format.utils'
import { useTradeProductStore } from '@/stores/TradeProduct/TradeProductStore'
import senderRequest, { RequestResult } from '@/plugins/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

const props = defineProps<{
  productCity: IProductCity
  indexProductCity: number
  product: ITradeShopProduct
  isRestProduct: boolean
}>()

const emit = defineEmits<{
  (e: 'onPointIsAvailableChange', value: boolean): void
  (e: 'onDeleteShopProduct'): void
}>()

const { sendPost } = senderRequest()
const isDeleteProductWindow = ref(false)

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
  store.openDetourInfo(
    props.product.shopId,
    props.product.productId,
    props.productCity.cityId,
    props.productCity.cityName,
  )
}

const delShopProductWindow = async (shopId: number, sku: string) => {
  isDeleteProductWindow.value = true
}

const deleteShopProduct = async (confirm: boolean) => {
  if (!confirm) {
    console.log('stopped here')
    return
  }
  console.log('shopId', props.product.shopId)
  console.log('sku', props.product.sku)
  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/delete-product', {
      shopId: props.product.shopId,
      sku: props.product.sku,
    })
  )
  if (requestStatus) emit('onDeleteShopProduct')
}
</script>

<template>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Город / место</div>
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
    <div class="shopProduct__mobLabel text-disabled">Предзаказ</div>
    <InputEditable
      :value="props.productCity.preOrder"
      available-zero
      append=" д"
      format="number"
      field="preOrder"
      api="shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('preOrder', value, data)"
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
      api="shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('provPrice', value, data)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Цена</div>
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
        api="shop/product/city/create-or-update"
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="(value, data) => handleChange('price', value, data)"
      />
      <div v-if="props.productCity.provPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.price"
          :prov-price="props.productCity.provPrice"
          :commission="
            modifyCommission(
              product?.isPromo ? product?.commissionPromo : product?.commission,
              store.shopById(product.shopId)?.discountCommission,
            )
          "
          :delivery-price="product?.deliveryPrice || '0'"
          :minus-percent-margin="
            store.shopById(product.shopId)?.minusPercentMargin
          "
          :use-margin-delivery="
            store.shopById(product.shopId)?.isUseMarginDelivery
          "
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
        api="shop/product/city/create-or-update"
        :payload="{
          id: props.productCity.id,
          cityId: props.productCity.cityId,
          shopId: product.shopId,
          productId: product.productId,
        }"
        @update:value="(value, data) => handleChange('minPrice', value, data)"
      />
      <div v-if="props.productCity.provPrice && props.productCity.minPrice">
        <span class="pl-1 pr-1">/</span>
        <MarginSpan
          :price="props.productCity.minPrice"
          :prov-price="props.productCity.provPrice"
          :commission="
            modifyCommission(
              product?.currentCommission,
              store.shopById(product.shopId)?.discountCommission,
            )
          "
          :delivery-price="product.deliveryPrice"
          :minus-percent-margin="
            store.shopById(product.shopId)?.minusPercentMargin
          "
          :use-margin-delivery="
            store.shopById(product.shopId)?.isUseMarginDelivery
          "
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
      api="shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('maxPrice', value, data)"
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
      api="shop/product/city/create-or-update"
      :payload="{
        id: props.productCity.id,
        cityId: props.productCity.cityId,
        shopId: product.shopId,
        productId: product.productId,
      }"
      @update:value="(value, data) => handleChange('step', value, data)"
    />
  </div>
  <div class="shopProduct__city__item">
    <div class="shopProduct__mobLabel text-disabled">Точки продаж</div>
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
          api="shop/product/city/change-available-point"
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
    <div v-else class="text-secondary">Отсутствуют</div>
  </div>
  <div
    v-if="product.isBotEnabled"
    class="shopProduct__city__item item__no-border-bottom d-flex gap-1 justify-space-between"
    style="line-height: 1.2"
  >
    <div>
      <div
        v-if="store.shopById(product.shopId)?.isBotDown"
        class="d-flex gap-1"
      >
        <SwitchEditable
          :value="props.productCity.isDownPrice"
          field="isDownPrice"
          :payload="{
            id: props.productCity.id,
            cityId: props.productCity.cityId,
            shopId: product.shopId,
            productId: product.productId,
          }"
          api="shop/product/city/create-or-update"
          enabled-text="Пониж."
          disabled-text="Пониж."
          disabled-color="disabled"
          @update:value="
            (value, data) => handleChange('isDownPrice', value, data)
          "
        />
      </div>
      <div v-else class="text-caption text-warning">Понижение откл.</div>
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
          api="shop/product/city/create-or-update"
          enabled-text="Повыш."
          disabled-text="Повыш."
          disabled-color="disabled"
          @update:value="
            (value, data) => handleChange('isUpPrice', value, data)
          "
        />
      </div>
      <div v-else class="text-caption text-warning">Повышение откл.</div>
    </div>
    <VBtn
      class="deleteShop"
      size="x-small"
      color="error"
      @click="delShopProductWindow(props.product.shopId, props.product.sku)"
    >
      <v-icon>mdi-delete</v-icon>
    </VBtn>
  </div>

  <div
    v-else
    class="shopProduct__city__item item__no-border-bottom text-disabled d-flex justify-space-between"
  >
    Бот отключен
    <VBtn class="deleteShop" size="x-small" color="error" @click="delShopProductWindow(props.product.shopId, props.product.sku)">
      <v-icon>mdi-delete</v-icon>
    </VBtn>
  </div>
  <ConfirmationDialog
    v-model:isDialogVisible="isDeleteProductWindow"
    confirmation-msg="Вы хотите удалить этот товар?"
    @confirm="deleteShopProduct"
  />
</template>
