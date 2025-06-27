<script setup lang="ts">
import DetourBotFormat from '@/views/components/resolvers/DetourBotFormat.vue'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'
import RestProducts from '@/views/components/trade/product/RestProducts.vue'
import ProductCardCityRow from '@/views/components/trade/halyk/ProductCardCityRow.vue'
import ProductCardCityRowMassive from '@/views/components/trade/halyk/ProductCardCityRowMassive.vue'

import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import ProductComment from '@/views/trade/product/components/halyk/ProductComment.vue'
import ProductCategoryInfo from '@/views/trade/product/components/ProductCategoryInfo.vue'
import ProductDampingLevel from '@/views/trade/product/components/ProductDampingLevel.vue'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { IHalykTradeShopProduct } from '@/entities/trade/shop/product/city/ITradeShopProduct'
import { ISelectedShopProduct } from '@/pages/trade/halyk/product/index.vue'

const props = defineProps<{
  product: IHalykTradeShopProduct
  indexProduct: number
  showOnlyBuyedCities: boolean
  showAllShopsProducts: boolean
}>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'onDeleteShopProduct'): void
  (e: 'selectShopProductEmit', payload: ISelectedShopProduct): void
}

const { sendPost } = senderRequest()
const isDeleteProductWindow = ref(false)

const store = useTradeProductStore()
const isSelected = computed(() =>
  store.selectedProductIds.includes(props.product.productId),
)

const handleUpdateProduct = (key: string, value: string | boolean) => {
  const tempProduct: IHalykTradeShopProduct = { ...props.product }

  tempProduct[key] = value
  store.updateProduct(tempProduct)
}

const selectProduct = () => {
  if (store.selectedProductIds.includes(props.product.productId))
    store.deleteSelectedProduct(props.product.productId)
  else store.addSelectedProduct(props.product.productId)
}

const delShopProductWindow = async () => {
  isDeleteProductWindow.value = true
}

const deleteShopProduct = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus } = <RequestResult>(
    await sendPost('halyk/shop/product/delete-product', {
      shopId: props.product.shopId,
      sku: props.product.sku,
    })
  )

  if (requestStatus) emit('onDeleteShopProduct')
}

const gridClass = () => {
  if (store.selectedShop?.isUseXml) {
    if (store.selectedShop?.isOrdersFunctionOn) {
      return 'shopProduct__grid__useXml__orders'
    }
    return 'shopProduct__grid__useXml'
  }

  if (store.selectedShop?.isOrdersFunctionOn) return 'shopProduct__grid__orders'
  return 'shopProduct__grid'
}

const openShopProductPayment = () => {
  emit('selectShopProductEmit', props.product)
}
</script>

<template>
  <VCard :class="[props.indexProduct !== 0 ? 'mt-5' : '', 'shopProduct']">
    <div class="pl-3 pr-4 pb-4 pt-2">
      <div class="shopProduct__info" style="font-size: 13px">
        <div class="d-flex align-start">
          <VCheckbox v-model="isSelected" @change="selectProduct" />
          <ProductImage :img="product.thumbnailUrl" />
          <div class="ml-1">
            <ProductTitle
              :id="product?.productId"
              :name="product?.productName"
              :url="product.marketUrl"
            />
            <div
              class="text-secondary d-flex gap-1 flex-wrap"
              style="font-size: 12px"
            >
              <span>{{
                product.categoryName ? product.categoryName : 'Неизвестна'
              }}</span>
              /
              <span>{{
                product.brandName ? product.brandName : 'Неизвестен'
              }}</span>
              /
              <span>{{ product.productId }}</span>
            </div>
            <div class="text-disabled" style="font-size: 12px">
              Артикул: {{ product.sku }}
            </div>
            <SwitchEditable
              :value="product.isBotEnabled"
              class="text-sm mt-1"
              field="isBotEnabled"
              :enabled-text="$t('pages.product.bot.bot-enabled')"
              :disabled-text="$t('pages.product.bot.bot-disabled')"
              disabled-color="error"
              :api="
                product.isBotEnabled
                  ? 'halyk/shop/product/batch-disable-bot'
                  : 'halyk/shop/product/batch-enable-bot'
              "
              :payload="{
                shopId: product.shopId,
                productIds: [product.productId],
              }"
              @update:value="
                (value) => handleUpdateProduct('isBotEnabled', value)
              "
            />
            <div
              class="text-info d-flex gap-1 flex-wrap cursor-pointer align-center"
              style="font-size: 12px"
              @click="openShopProductPayment"
            >
              <span v-if="product.paymentType === 'CART'"
                >Мониторинг: Оплата картой</span
              >
              <span v-else-if="product.paymentType === 'CREDIT'">
                Мониторинг: Кредит-{{ props.product.installmentOrLoanPeriod }}
              </span>
              <span v-else
                >Рассрочка-{{ props.product.installmentOrLoanPeriod }}</span
              >
              <VTooltip
                location="top"
                transition="scale-transition"
                activator="parent"
              >
                {{ $t('pages.product.monitoring-incorrect-tooltip') }}
              </VTooltip>
              <VIcon
                v-if="product.isIncorrectMonitoring"
                color="warning"
                icon="mdi-alert-circle-outline"
                size="small"
                class="ml-1"
                title="Некорректная настройка мониторинга"
              />
            </div>
            <div v-if="product.isSendQueue" class="text-warning text-sm mt-1">
              Применение цены...
            </div>
          </div>
        </div>
        <div class="">
          <ProductCategoryInfo
            :commission="product.commission?.acquiring"
            :commission-promo="product.commission?.acquiring"
            :product-weight="product.weight"
            :delivery-price="product.commission?.deliveryPriceIntercity"
            :promo="product?.isPromo"
          />
          <div class="d-flex justify-end align-center gap-3 mt-2">
            <DetourBotFormat
              v-if="product.isOnSale && product.isBotEnabled"
              style="font-size: 12px"
              :detour="product.detourTime ? +product.detourTime : 0"
            />
            <VChip
              v-if="!store.shopById(product.shopId)"
              :color="store.resolveOfferStatus(product.isOnSale).color"
            >
              {{ store.resolveOfferStatus(product.isOnSale).text }}
            </VChip>
            <SwitchEditable
              v-else
              :value="product.isOnSale"
              :enabled-text="$t('pages.product.bot.on-sale')"
              :disabled-text="$t('pages.product.bot.not-in-sale')"
              field="isOnSale"
              api="halyk/shop/product/change-sale-status"
              :payload="{
                shopId: product.shopId,
                productId: product.productId,
                productCabinetId: product.productCabinetId,
                isOnSale: !product.isOnSale,
              }"
              @update:value="(value) => handleUpdateProduct('isOnSale', value)"
            />
          </div>
          <div
            v-if="product.dampingLevel && product.isOnSale"
            class="text-right mt-1"
          >
            <ProductDampingLevel :damping-level="product.dampingLevel" />
          </div>
        </div>
      </div>

      <div class="mt-2 flex flex-col gap-3">
        <div
          v-if="product.cities.length > 1"
          class="shopProduct__city px-4 py-2 align-center"
          :class="gridClass()"
        >
          <ProductCardCityRowMassive :product="product" />
        </div>
        <div
          v-for="(productCity, indexProductCity) in showOnlyBuyedCities
            ? store.filterBuyed(product.cities)
            : product.cities"
          :key="indexProductCity"
          class="shopProduct__city px-4 py-2 align-center"
          :class="gridClass()"
        >
          <ProductCardCityRow
            :product-city="productCity"
            :index-product-city="indexProductCity"
            :product="product"
            :is-rest-product="false"
          />
        </div>
      </div>
    </div>
    <div class="text-sm pa-3 gap-2 d-flex position-relative tr-shop">
      <ProductComment
        :shop-id="product.shopId"
        :shop-product-id="product.id"
        :text="product.comment || ''"
      />
    </div>
    <div v-if="showAllShopsProducts">
      <div
        v-for="(productItem, i) in store.getRestProducts(product.productId)"
        :key="i"
      >
        <VDivider />
        <RestProducts
          :product="productItem"
          :index-product="i"
          :show-only-buyed-cities="showOnlyBuyedCities"
        />
      </div>
    </div>
    <ConfirmationDialog
      v-model:isDialogVisible="isDeleteProductWindow"
      confirmation-msg="Вы хотите удалить этот товар?"
      @confirm="deleteShopProduct"
    />
  </VCard>
</template>
