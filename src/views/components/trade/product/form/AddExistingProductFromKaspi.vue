<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import { requiredValidator, requiredValidatorOnlyEnabled } from '@validators'

import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'

import SelectListProduct from '@/views/trade/product/components/SelectListProduct.vue'
import ShopSwitchForProducts from '@/views/trade/product/components/ShopSwitchForProducts.vue'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'

const query = ref('')
const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isPreloaderSelect = ref(false)
const isSendForm = ref(false)
const isSearch = ref(false)
const selectedShopId = ref(0)
const currentRouter = useRouter()

const { sendPost, sendGet } = senderRequest()

const entityNotFound = ref(false)

const stage = ref(1)
const productList = ref([])
const selectedProductId = ref('')
const selectedProduct = ref({})
const shopData = ref<any>(null)
const isGlobalPrice = ref(true)
const globalPrice = ref(null)
const isAllPoints = ref(false)
const refPoints = ref([])
const sku = ref('')
const productVariants = ref<any[]>([])
const selectedVariantProductId = ref('')

const search = async () => {
  isSearch.value = true
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop-kaspi-product/search-from-kaspi', {
      query: query.value,
    })
  )

  if (requestStatus) productList.value = data.list

  isPreloader.value = false
}

const getProductMaster = async (productId: string, hasVariants: boolean) => {
  isPreloaderSelect.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop-kaspi-product/get-product-master-from-kaspi', {
      shopId: selectedShopId.value,
      productId: selectedProductId.value,
      hasVariants: hasVariants,
    })
  )
  if (requestStatus) {
    const findIndex = productList.value.findIndex(
      (product: any) => product.id === productId,
    )

    selectedProduct.value = productList.value[findIndex]
    shopData.value = data.shopData
    sku.value = data.shopData[0].sku
    if (data.hasVariants) {
      productVariants.value = data.variants.matrix
      selectedVariantProductId.value = data.variants.matrix[0]?.productCode
      selectedProduct.value.id = selectedVariantProductId.value
    }

    stage.value = 2
  }
  isPreloaderSelect.value = false
}

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop-kaspi-product/form', {
      shopId: selectedShopId.value,
      productId: selectedProductId.value,
      sku: sku.value,
      shopData: shopData.value,
    })
  )

  if (requestStatus) return currentRouter.push('/trade/product/')

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid) await sendForm()
  })
}

const selectProduct = async (product: { id: string; hasVariants: boolean }) => {
  selectedProductId.value = product.id

  return getProductMaster(product.id, product.hasVariants)
}

const selectShop = (data: { id: number; selected: boolean }) => {
  selectedShopId.value = data.id
}

const change = (field: string, value: any) => {
  shopData.value.forEach((city: any, index: number) => {
    if (field === 'available')
      shopData.value[index].points.forEach((point: any, indexPoint: number) => {
        shopData.value[index].points[indexPoint][field] = value
      })
    else shopData.value[index][field] = value
  })
}

const getRusSize = (variant: any) => {
  return (
    variant.characteristic?.values?.find((v: any) => v.dimension === 'RUS')
      ?.value || '-'
  )
}

const getIntSize = (variant: any) => {
  return (
    variant.characteristic?.values?.find((v: any) => v.dimension === 'INT')
      ?.value || '-'
  )
}

watch(isAllPoints, () => {
  change('available', isAllPoints.value)
})

watch(globalPrice, () => {
  change('price', globalPrice.value)
})

watch(selectedVariantProductId, (newId) => {
  if (newId) {
    selectedProductId.value = newId
    selectedProduct.value.id = newId
  }
})

const back = () => {
  stage.value = 1
}
</script>

<template>
  <VRow v-if="!entityNotFound">
    <VCol>
      <VCardText>
        <VRow v-show="stage === 1">
          <ShopSwitchForProducts
            @selected-shop="selectShop"
            :shop-id="selectedShopId"
          />
        </VRow>
        <VRow v-if="selectedShopId" class="mt-n1">
          <VCol v-if="stage === 1" cols="12" md="12">
            <VRow>
              <VCol cols="12">
                <div class="font-weight-semibold">
                  {{ $t('pages.product.form.product-already-on-kaspi') }}
                </div>
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model="query"
                  type="text"
                  :label="$t('pages.common.search')"
                  :hint="$t('pages.product.form.search-hint')"
                  persistent-hint
                  @keyup.enter="search"
                >
                  <template #append-inner>
                    <VFadeTransition leave-absolute>
                      <VProgressCircular
                        v-if="isPreloader"
                        size="24"
                        color="primary"
                        indeterminate
                      />
                    </VFadeTransition>
                  </template>

                  <!-- Append -->
                  <template #append>
                    <VBtn
                      class="mt-n2"
                      variant="outlined"
                      :disabled="isPreloader"
                      @click="search"
                    >
                      <span>{{ $t('pages.common.search') }}</span>
                    </VBtn>
                  </template>
                </VTextField>
              </VCol>
              <VCol v-if="!isPreloader" cols="12" md="12">
                <VRow v-if="productList.length > 0" class="match-height mt-2">
                  <VCol
                    v-for="(product, index) in productList"
                    :key="index"
                    cols="12"
                    md="4"
                  >
                    <SelectListProduct
                      :product="product"
                      :selected-id="selectedProductId"
                      :preloader="isPreloaderSelect"
                      @select="selectProduct"
                    />
                  </VCol>
                </VRow>
                <div v-else-if="isSearch" class="text-secondary text-center">
                  {{ $t('pages.product.product-not-found') }}
                </div>
              </VCol>
            </VRow>
          </VCol>
          <VCol v-else-if="stage === 2" cols="12" md="12">
            <VForm
              ref="refForm"
              v-model="isFormValid"
              @submit.prevent="onSubmit"
            >
              <div class="d-flex align-center">
                <ProductImage :img="selectedProduct?.previewImages[0]?.large" />
                <div class="text-sm">
                  <a
                    :href="`https://kaspi.kz/shop/p/p-${selectedProduct.id}`"
                    class="text-link"
                    target="_blank"
                    >{{ selectedProduct.title }}</a
                  >
                  <div class="text-secondary mt-1">
                    {{ selectedProduct.id }}
                  </div>
                </div>
              </div>
              <div class="mt-6">
                <VTextField
                  v-model="sku"
                  label="Артикул"
                  hint="Укажите желаемый артикул"
                  persistent-hint
                  :rules="[requiredValidator]"
                />
              </div>
              <div v-if="productVariants.length" class="mt-6">
                <div class="text-subtitle-1 mb-2">Выберите вариацию:</div>
                <VRow>
                  <VCol
                    v-for="(variant, index) in productVariants"
                    :key="variant.productCode"
                    cols="12"
                    sm="6"
                    md="4"
                  >
                    <VCard
                      class="custom-option"
                      :class="{
                        active:
                          selectedVariantProductId === variant.productCode,
                      }"
                      @click="selectedVariantProductId = variant.productCode"
                      style="cursor: pointer"
                    >
                      <VCardText class="text-center">
                        <div class="font-weight-medium text-lg">
                          {{ getRusSize(variant) }} / {{ getIntSize(variant) }}
                        </div>
                        <div class="text-secondary text-sm mt-1">
                          Код товара: {{ variant.productCode }}
                        </div>
                      </VCardText>
                    </VCard>
                  </VCol>
                </VRow>
              </div>

              <div class="mt-6">
                <VTable class="border" style="border-bottom: 0 !important">
                  <thead>
                    <tr>
                      <th>{{ $t('pages.product.form.city') }}</th>
                      <th>{{ $t('pages.product.form.price') }}</th>
                      <th>{{ $t('pages.product.form.pickup-existance') }}</th>
                    </tr>
                    <tr>
                      <th />
                      <th>
                        <VCheckbox
                          v-model="isGlobalPrice"
                          class="mt-n3"
                          label="Одна для всех городов"
                        />
                        <VTextField
                          v-model.number="globalPrice"
                          :disabled="!isGlobalPrice"
                          type="number"
                          :rules="[
                            requiredValidatorOnlyEnabled(
                              globalPrice,
                              isGlobalPrice,
                            ),
                          ]"
                        />
                      </th>
                      <th>
                        <VCheckbox v-model="isAllPoints" label="Все пункты" />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, key) in shopData" :key="key">
                      <td class="font-weight-semibold">
                        {{ item.cityName }}
                      </td>
                      <td>
                        <VTextField
                          v-model.number="item.price"
                          :disabled="isGlobalPrice"
                          type="number"
                          :rules="[
                            requiredValidatorOnlyEnabled(
                              globalPrice,
                              isGlobalPrice,
                            ),
                          ]"
                        />
                      </td>
                      <td>
                        <div
                          v-for="(point, indexPoint) in item.points"
                          :key="indexPoint"
                        >
                          <VCheckbox
                            ref="refPoints"
                            v-model="point.available"
                            :label="`${point.name} (${point.address})`"
                          />
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </VTable>
              </div>
              <div class="d-flex justify-space-between mt-6">
                <VBtn color="secondary" @click="back">{{
                  $t('pages.common.back')
                }}</VBtn>
                <SubmitBtn :preloader="isSendForm" />
              </div>
            </VForm>
          </VCol>
        </VRow>
        <div v-else class="text-sm mt-3 text-secondary">
          {{ $t('pages.product.form.select-shop-to-add-product') }}
        </div>
      </VCardText>
    </VCol>
  </VRow>
  <VRow v-else>
    <VCol cols="12">
      <EntityNotFound />
    </VCol>
  </VRow>
</template>

<style lang="scss">
.custom-radio-options {
  .v-selection-control-group {
    inline-size: 100%;
  }
}

.custom-option {
  padding: 0.8rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>

<route lang="yaml">
meta:
  action: KaspiShopProductForm
  subject: KaspiShop
</route>
