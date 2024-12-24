<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import { requiredValidator, requiredValidatorOnlyEnabled } from '@validators'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isSendForm = ref(false)
const selectedShopId = ref(0)
const currentRouter = useRouter()
const store = useTradeProductStore()

const { sendPost, sendGet } = senderRequest()

const entityNotFound = ref(false)

const stage = ref(2)
const selectedProductId = ref('')
const selectedProduct = ref({})
const shopData = ref<any>(null)
const isGlobalPrice = ref(true)
const globalPrice = ref(null)
const isAllPoints = ref(false)
const refPoints = ref([])
const sku = ref('')


const fetchList = async () => {
  isPreloader.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list', {})
  )

  if (requestStatus) {
    console.log(data)
    store.setShops(data.list)
    store.setSelectedShop(data.selectedShop)
  }
  isPreloader.value = false
}

const fetchShopData = async (id: number) => {
  isPreloader.value = true
  store.setSelectedProducts([])
  isPreloader.value = true


  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-by-id/', { id: id })
  )

  if (requestStatus) {
    console.log(data.entity);
    shopData.value = data.entity.cities
  }
  console.log(store.shops)
  isPreloader.value = false
}

const generateSku = async (shopId: number, productId: number) => {
  isPreloader.value = true
  store.setSelectedProducts([])
  isPreloader.value = true


  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop-kaspi-product/generate/', { shopId: shopId, productId: productId })
  )

  if (requestStatus) {
    console.log(data.entity);
    shopData.value = data.entity.cities
  }
  console.log(store.shops)
  isPreloader.value = false
}


fetchShopData(246)
fetchList()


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

const selectShop = (data: { id: number; selected: boolean }) => {
  selectedShopId.value = data.id
  fetchShopData(data.id);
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

watch(isAllPoints, () => {
  change('available', isAllPoints.value)
})

watch(globalPrice, () => {
  change('price', globalPrice.value)
})

</script>
<!-- [PROPS] selectedProduct -> id, name, thumbnaiUrl -->
<!-- [PROPS] sku need to generate with API-->
<!-- shopData -> cityName, points-->
<!-- points -> name, address, available -->
<template>
  <VRow v-if="!entityNotFound">
    <VCol >
        <VCardText>
          <VCol cols="12">
            <VBtnToggle
                    mandatory
                    divided
                    class="h-max overflow-x-scroll md:overflow-x-hidden"
                    color="primary"
                    variant="outlined"
                >
                    <VBtn
                    v-for="(shop, key) in store.shops"
                    :key="key"
                    size="small"
                    :value="shop.id"
                    style="height: 30px"
                    @click="selectShop(shop)"
                    >
                    {{ shop.name }}
                    </VBtn>
                </VBtnToggle>
        </VCol>
          <VRow v-if="selectedShopId" class="mt-n1">
            
            <VCol v-if="stage === 2" cols="12" md="12">
              <VForm ref="refForm" v-model="isFormValid" @submit.prevent="onSubmit">
                <div class="d-flex align-center">
                  <ProductImage :img="selectedProduct.thumbnailUrl" />
                  <div class="text-sm">
                    <a :href="`https://kaspi.kz/shop/p/p-${selectedProduct.id}`" class="text-link" target="_blank">{{
                      selectedProduct.name }}</a>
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
                <div class="mt-6">
                  <VTable class="border" style="border-bottom: 0 !important">
                    <thead>
                      <tr>
                        <th>{{$t("pages.product.form.price")}}</th>
                        <th>{{$t("pages.product.form.pickup-existance")}}</th>
                      </tr>
                      <tr>
                        <th>
                          <VCheckbox v-model="isGlobalPrice" class="mt-n3" label="Одна для всех городов" />
                          <VTextField
                            v-model.number="globalPrice"
                            :disabled="!isGlobalPrice"
                            type="number"
                            :rules="[
                            requiredValidatorOnlyEnabled(
                              globalPrice,
                              isGlobalPrice,
                            )]"
                          />
                        </th>
                        <th>
                          <VCheckbox v-model="isAllPoints" label="Все пункты" />
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(item, key) in shopData" :key="key">
                        <td>
                          <VTextField v-model.number="item.price" :disabled="isGlobalPrice" type="number" :rules="[
                            requiredValidatorOnlyEnabled(
                              globalPrice,
                              isGlobalPrice,
                            ),
                          ]" />
                        </td>
                        <td>
                          <div v-for="(point, indexPoint) in item.points" :key="indexPoint">
                            <VCheckbox ref="refPoints" v-model="point.available"
                              :label="`${point.name} (${point.address})`" />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </VTable>
                </div>
                <div class="d-flex justify-space-between mt-6">
                  <SubmitBtn :preloader="isSendForm" />
                </div>
              </VForm>
            </VCol>
          </VRow>
          <div v-else class="text-sm mt-3 text-secondary">
            {{$t("pages.product.form.select-shop-to-add-product")}}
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
