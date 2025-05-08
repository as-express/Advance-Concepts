<script setup lang="ts">
import type ITradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import DetourBotFormat from '@/views/components/resolvers/DetourBotFormat.vue'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import ProductTitle from '@/views/trade/product/components/ProductTitle.vue'
import RestProducts from '@/views/components/trade/product/RestProducts.vue'
import ProductCardCityRow from '@/views/components/trade/product/ProductCardCityRow.vue'
import ProductCardCityRowMassive from '@/views/components/trade/product/ProductCardCityRowMassive.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import ProductComment from '@/views/trade/product/components/ProductComment.vue'
import ProductCategoryInfo from '@/views/trade/product/components/ProductCategoryInfo.vue'
import ProductDampingLevel from '@/views/trade/product/components/ProductDampingLevel.vue'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

const props = defineProps<{
  product: ITradeShopProduct
  indexProduct: number
  showOnlyBuyedCities: boolean
  showAllShopsProducts: boolean
}>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'onDeleteShopProduct'): void
  (e: 'openBotTimeModal', product: ITradeShopProduct): void
}

const { sendPost } = senderRequest()
const isDeleteProductWindow = ref(false)

const store = useTradeProductStore()
const isSelected = computed(() =>
  store.selectedProductIds.includes(props.product.productId),
)

const handleUpdateProduct = (key: string, value: string | boolean) => {
  const tempProduct: ITradeShopProduct = { ...props.product }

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
    await sendPost('shop/product/delete-product', {
      shopId: props.product.shopId,
      sku: props.product.sku,
    })
  )

  if (requestStatus) emit('onDeleteShopProduct')
}

const gridClass = () => {
  if (store.selectedShop?.isUseXml || store.selectedShop?.isSendPreorder) {
    if (store.selectedShop?.isOrdersFunctionOn) {
      return 'shopProduct__grid__useXml__orders'
    }
    return 'shopProduct__grid__useXml'
  }

  if (store.selectedShop?.isOrdersFunctionOn) return 'shopProduct__grid__orders'
  return 'shopProduct__grid'
}

const toggleFavourite = async (product: ITradeShopProduct) => {
  const isFavourite = !product.isFavourite

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/change-is-favourite', {
      shopId: props.product.shopId,
      productId: props.product.productId,
      isFavourite: isFavourite,
    })
  )

  if (requestStatus) {
    product.isFavourite = isFavourite
  }
}

const openBotSettingModal = () => {
  emit('openBotTimeModal', props.product)
}
</script>

<template>
  <VCard :class="props.indexProduct !== 0 ? 'mt-5' : ''" class="shopProduct">
    <div class="pl-3 pr-4 pb-4 pt-2">
      <div class="shopProduct__info" style="font-size: 13px">
        <div class="d-flex align-start">
          <div class="d-flex flex-column">
            <VCheckbox v-model="isSelected" @change="selectProduct" />
            <VIcon
              @click="toggleFavourite(props.product)"
              class="cursor-pointer"
              :style="{
                fontSize: '1.5rem',
              }"
              :class="{
                'icon-favourite': props.product.isFavourite,
                'icon-not-favourite': !props.product.isFavourite,
              }"
            >
              mdi-star
            </VIcon>
          </div>
          <ProductImage :img="product.thumbnailUrl" />
          <div class="ml-1 gap-1">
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
              :enabled-text="$t('pages.product.bot.bot-enabled')"
              :disabled-text="$t('pages.product.bot.bot-disabled')"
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
            <div
              v-if="product.isBotEnabled"
              class="text-info d-flex gap-1 flex-wrap cursor-pointer"
              style="font-size: 12px"
              @click="openBotSettingModal"
            >
              <span
                v-if="
                  (product.botStartTime ||
                    store.shopById(product.shopId)?.botStartTime) &&
                  (product.botEndTime ||
                    store.shopById(product.shopId)?.botEndTime)
                "
              >
                {{
                  product?.botStartTime?.substring(0, 5) ||
                  store.shopById(product.shopId)?.botStartTime?.substring(0, 5)
                }}
                -
                {{
                  product?.botEndTime?.substring(0, 5) ||
                  store.shopById(product.shopId)?.botEndTime?.substring(0, 5)
                }}
              </span>
              <span v-else>Круглосуточно</span>
            </div>
            <div v-if="product.isSendQueue" class="text-warning text-sm mt-1">
              Применение цены...
            </div>
          </div>
        </div>
        <div class="">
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
          <div class="d-flex justify-end align-center mt-2">
            <VBtn
              class="ml-"
              size="x-small"
              color="error"
              @click="delShopProductWindow"
            >
              <v-icon>mdi-delete</v-icon>
            </VBtn>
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
        :product-id="product.productId"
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
  </VCard>
  <ConfirmationDialog
    v-model:isDialogVisible="isDeleteProductWindow"
    confirmation-msg="Вы хотите удалить этот товар?"
    @confirm="deleteShopProduct"
  />
</template>

<style scoped>
.icon-favourite {
  color: gold;
}

.icon-not-favourite {
  color: #9e9e9e;
}

.zeromargin {
  margin: 0 !important;
  padding: 0 !important;
  justify-content: start !important;
}
</style>
