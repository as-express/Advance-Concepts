<script setup lang="ts">
import type ITradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import DetourBotFormat from '@/views/components/resolvers/DetourBotFormat.vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'

import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import ProductCategoryInfo from '@/views/trade/product/components/ProductCategoryInfo.vue'
import ProductDampingLevel from '@/views/trade/product/components/ProductDampingLevel.vue'
import { useTradeProductStore } from '@/stores/TradeProduct/TradeProductStore'

const props = defineProps<{
  product: ITradeShopProduct
  indexProduct: number
  showOnlyBuyedCities: boolean
}>()

const store = useTradeProductStore()

const handleUpdateProduct = (key: string, value: string | boolean) => {
  const tempProduct: ITradeShopProduct = { ...props.product }

  tempProduct[key] = value
  store.updateRestProduct(tempProduct)
}
</script>

<template>
  <div class="pl-3 pr-4 pb-4 pt-2">
    <div class="shopProduct__info" style="font-size: 13px">
      <div class="d-flex align-start">
        <VBtn size="small" variant="outlined" style="height: 64px">
          <a
            :href="`https://kaspi.kz/shop/info/merchant/${
              store.shopById(product.shopId)?.uniqueId
            }/address-tab/`"
            target="_blank"
            class="text-link font-weight-semibold"
          >
            {{ store.shopById(product.shopId)?.name }}
          </a>
        </VBtn>
        <div class="ml-8">
          <ProductTitle :id="product?.productId" :name="product?.productName" />
          <div class="text-disabled" style="font-size: 12px">
            Артикул: {{ product.sku }}
          </div>
          <SwitchEditable
            :value="product.isBotEnabled"
            class="text-sm mt-1"
            field="isBotEnabled"
            enabled-text="Бот активирован"
            disabled-text="Бот отключен"
            disabled-color="error"
            api="shop/product/change-bot-enabled"
            :payload="{
              shopId: product.shopId,
              productId: product.productId,
            }"
            @update:value="
              (value) => handleUpdateProduct('isBotEnabled', value)
            "
          />
          <div v-if="product.isSendQueue" class="text-warning text-sm mt-1">
            Применение цены...
          </div>
        </div>
      </div>
      <div>
        <ProductCategoryInfo
          :commission="product.commission ? product.commission : NaN"
          :commission-promo="product.commissionPromo ? product.commissionPromo : NaN"
          :product-weight="product.weight ? product.weight : null"
          :delivery-price="product.deliveryPrice ? product.deliveryPrice : null"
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
            enabled-text="На продаже"
            disabled-text="Снят с продажи"
            field="isOnSale"
            api="shop/product/change-sale-status"
            :payload="{
              shopId: product.shopId,
              productId: product.productId,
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
    <div class="mt-4">
      <div
        v-for="(productCity, indexProductCity) in showOnlyBuyedCities
          ? store.filterBuyed(product.cities)
          : product.cities"
        :key="indexProductCity"
        class="shopProduct__city px-4 py-2 align-center shopProduct__grid"
        :class="{
          'shopProduct__grid__useXml': store.shopById(product.shopId),
          'mt-3': indexProductCity !== 0,
        }"
      >
        <ProductCardCityRow
          :product-city="productCity"
          :index-product-city="indexProductCity"
          :selected-shop="store.selectedShop"
          :product="product"
          is-rest-product
        />
      </div>
    </div>
  </div>
</template>
