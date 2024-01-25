<script setup lang="ts">
import type ITradeShopProductCity from '@/entities/trade/shop/product/city/ITradeShopProductCity'
import DetourBotFormat from '@/views/components/resolvers/DetourBotFormat.vue'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'

import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import ProductComment from '@/views/trade/product/components/ProductComment.vue'
import ProductCategoryInfo from '@/views/trade/product/components/ProductCategoryInfo.vue'
import ProductDampingLevel from '@/views/trade/product/components/ProductDampingLevel.vue'

const props = defineProps<{
  product: ITradeShopProductCity
  selectedProductIds: string[]
  indexProduct: number
  selectedShop: any
  shopCities: any[]
  showOnlyBuyedCities: boolean
}>()

const emit = defineEmits<{
  (e: 'onClickDetour', cityId: string, cityName: string, productId: string): void
}>()

const handleDetour = (cityId: string, cityName: string) => {
  emit('onClickDetour', cityId, cityName, props.product.productId)
}

const resolveOfferStatus = (status: boolean) => {
  if (status) return { text: 'На продаже', color: 'success' }

  return { text: 'Архив', color: 'secondary' }
}

const filterBuyed = (cities) => {
  if (!cities) return []

  const activeCities = props.shopCities
    .filter((city: { status: string }) => city && city.status === 'ACTIVE')
    .map((city: { cityId: string }) => city.cityId)

  if (props.showOnlyBuyedCities.value)
    return cities.filter((city: { cityId: string }) =>
      activeCities.includes(city.cityId)
    )
  return cities
}
</script>

<template>
  <VCard :class="props.indexProduct !== 0 ? 'mt-5' : ''" class="shopProduct">
    <div class="pl-3 pr-4 pb-4 pt-2">
      <div class="shopProduct__info" style="font-size: 13px">
        <div class="d-flex align-start">
          <VCheckbox :value="product.productId" />
          <ProductImage :img="product.thumbnailUrl" />
          <div class="ml-1">
            <ProductTitle
              :id="product?.productId"
              :name="product?.productName"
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
              enabled-text="Бот активирован"
              disabled-text="Бот отключен"
              disabled-color="error"
              api="shop/product/change-bot-enabled"
              :payload="{
                shopId: product.shopId,
                productId: product.productId,
              }"
            />
            <div v-if="product.isSendQueue" class="text-warning text-sm mt-1">
              Применение цены...
            </div>
          </div>
        </div>
        <div>
          <ProductCategoryInfo
            :commission="product.commission"
            :commission-promo="product.commissionPromo"
            :product-weight="product.weight"
            :delivery-price="product.deliveryPrice"
            :promo="product?.isPromo"
          />
          <div class="d-flex justify-end align-center gap-3 mt-2">
            <DetourBotFormat
              v-if="product.isOnSale && product.isBotEnabled"
              style="font-size: 12px"
              :detour="product.detourTime ? +product.detourTime : 0"
            />
            <VChip
              v-if="!selectedShop.isUseXml"
              :color="resolveOfferStatus(product.isOnSale).color"
            >
              {{ resolveOfferStatus(product.isOnSale).text }}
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
          v-for="(productCity, indexProductCity) in filterBuyed(product.cities)"
          :key="indexProductCity"
          class="shopProduct__city px-4 py-2 align-center shopProduct__grid"
          :class="{
            'shopProduct__grid__useXml': selectedShop.isUseXml,
            'mt-3': indexProductCity !== 0,
          }"
        >
          <ProductTableCityRow
            :product-city="productCity"
            :index-product-city="indexProductCity"
            :selected-shop="selectedShop"
            :product="product"
            @on-click-detour="handleDetour"
          />
        </div>
      </div>
    </div>
    <div class="text-sm pa-3 gap-2 d-flex position-relative tr-shop">
      <ProductComment
        :shop-id="product.shopId"
        :shop-product-id="product.id"
        :text="product.comment"
      />
    </div>
  </VCard>
</template>
