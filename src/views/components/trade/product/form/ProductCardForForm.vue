<script setup lang="ts">
import type ITradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'

import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import ProductCategoryInfo from '@/views/trade/product/components/ProductCategoryInfo.vue'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import ProductCardCityRow from '@/views/components/trade/product/form/ProductCardCityRow.vue'
   
const props = defineProps<{
  product: ITradeShopProduct
  indexProduct: number
  isUseXml: boolean
}>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'onDeleteOffer',  index :number): void
}

const store = useTradeProductStore()

const handleUpdateProduct = (key: string, value: string | boolean) => {
  const tempProduct: ITradeShopProduct = { ...props.product }

  tempProduct[key] = value
  store.updateProduct(tempProduct)
}

const delShopOffer = async () => {
    emit('onDeleteOffer', props.indexProduct)
}
</script>

<template>
  <VCard :class="props.indexProduct !== 0 ? 'mt-5' : ''" class="shopProduct">
    <div class="pl-3 pr-4 pb-4 pt-2">
      <div class="shopProduct__info" style="font-size: 13px">
        <div class="d-flex align-start">
          <ProductImage :img="product.thumbnailUrl" />
          <div class="ml-1">
            <ProductTitle :id="product?.productId" :name="product?.productName" />
            <div class="text-secondary d-flex gap-1 flex-wrap" style="font-size: 12px">
              <span>{{
                product.categoryName ? product.categoryName : 'Неизвестна'
                }}
              </span>
              /
              <span>{{
                product.brandName ? product.brandName : 'Неизвестен'
                }}
              </span>
              /
              <span>{{ product.productId }}</span>
            </div>
            <div class="text-disabled" style="font-size: 12px">
              Артикул: {{ product.sku }}
            </div>
            <SwitchEditable :value="product.isBotEnabled" class="text-sm mb-2" field="isBotEnabled"
              :enabled-text="$t('pages.product.bot.bot-enabled')" :disabled-text="$t('pages.product.bot.bot-disabled')"
              disabled-color="error" :payload="{
                shopId: product.shopId,
                productId: product.productId,
              }" @update:value="(value) => handleUpdateProduct('isBotEnabled', value)
                " />
          </div>
        </div>
        <div class="">
          <ProductCategoryInfo :commission="product.commission" :commission-promo="product.commissionPromo"
            :product-weight="product.weight" :delivery-price="product.deliveryPrice" :promo="product?.isPromo" />
          <div class="flex justify-end items-center gap-3 mt-2">
            <SwitchEditable :value="product.isOnSale" :enabled-text="$t('pages.product.bot.on-sale')"
              :disabled-text="$t('pages.product.bot.not-in-sale')" field="isOnSale"
              :payload="{
                shopId: product.shopId,
                productId: product.productId,
              }" @update:value="(value) => handleUpdateProduct('isOnSale', value)" />
          </div>
          <div class="d-flex justify-end align-center mt-2">
            <VBtn
              class="ml-"
              size="x-small"
              color="error"
              @click="delShopOffer"
            >
              <v-icon>mdi-delete</v-icon>
            </VBtn>
          </div>
        </div>
      </div>
      <div class="text-xs text-center">
        <div class="shopProduct__headerInner__form hidden md:grid" :class="!$props.isUseXml
          ? 'shopProduct__grid__form'
          : 'shopProduct__grid__form__useXml'
          ">
          <div>{{ $t("pages.product.city-place") }}</div>
          <div v-if="$props.isUseXml">{{ $t("pages.product.preorder") }}</div>
          <div>{{ $t("pages.product.purchase-price") }}</div>
          <div>{{ $t("pages.product.price-margin") }}</div>
          <div>{{ $t("pages.product.min-price-margin") }}</div>
          <div>{{ $t("pages.product.max-price-margin") }}</div>
          <div>{{ $t("pages.product.step") }}</div>
          <div>{{ $t("pages.product.shop-point") }}</div>
        </div>
        <div v-for="(productCity, indexProductCity) in product.cities" :key="indexProductCity"
          class="shopProduct__city__form px-3 py-2 align-center shopProduct__grid__form my-2">
          <ProductCardCityRow
            :product-city="productCity"
            :index-product-city="indexProductCity"
            :is-use-xml="$props.isUseXml"
            :product="product"
            />
        </div>
      </div>

    </div>
  </VCard>
</template>