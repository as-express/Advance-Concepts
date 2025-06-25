<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import { requiredValidator, requiredValidatorOnlyEnabled } from '@validators'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import ProductImage from '@/views/trade/product/components/ProductImage.vue'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import { getUserData } from '@/app/router/utils'
const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isSendForm = ref(false)
const selectedShopId = ref(0)
const currentRouter = useRouter()
const store = useTradeProductStore()
const user = getUserData()

const { sendPost, sendGet } = senderRequest()

const entityNotFound = ref(false)

interface Props {
  id: string
  name: string
  productId: string
  thumbnaiUrl: string
  isOpenDialog: boolean
}
const props = defineProps<Props>()
const isConfirmDialogOpen = ref(true)
const stage = ref(2)
const selectedProductId = ref('')
const selectedProduct = ref({})
const shopData = ref<any>(null)
const isGlobalPrice = ref(true)
const globalPrice = ref(null)
const isAllPoints = ref(false)
const refPoints = ref([])
const sku = ref('')
const selectedUniqueIdString = ref('')

const fetchList = async () => {
  if(user.role === 'SUPERADMIN' || user.role === 'MANAGER') return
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

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop-kaspi-product/get-product-master-from-kaspi', {
      shopId: selectedShopId.value,
      productId: props.productId,
      hasVariants: false,
    })
  )

  if (requestStatus) {
    shopData.value = data.shopData
    sku.value = shopData.value[0].sku
  }
  isPreloader.value = false
}

fetchList()

watchEffect(() => {
  selectedProduct.value = props
  isConfirmDialogOpen.value = props.isOpenDialog
  console.log(props.thumbnaiUrl)
})

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop-kaspi-product/form', {
      shopId: selectedShopId.value,
      productId: selectedProduct.value.id,
      sku: sku.value,
      shopData: shopData.value,
    })
  )

  if (requestStatus) return currentRouter.push('/trade/product/')

  isSendForm.value = false
}

// const sendGenerateSku = async () => {
//   console.log(selectedShopId.value, props.id)
//   const { requestStatus, data } = <RequestResult>(
//     await sendPost('shop-kaspi-product/generate', {
//       shopId: selectedShopId.value,
//       productId: props.id,
//     })
//   )
//   if (requestStatus) {
//     sku.value = data.sku
//     console.log(sku)
//   }
// }

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid) await sendForm()
  })
}

const selectShop = (data: { id: number; uniqueId: string }) => {
  selectedShopId.value = data.id
  selectedUniqueIdString.value = data.uniqueId
  fetchShopData(data.id)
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

// watch(shopData, () => {
//   sendGenerateSku()
// })

const closeDialog = () => {
  isConfirmDialogOpen.value = false
  selectedShopId.value = 0
  sku.value = ''
}
</script>
<!-- [PROPS] selectedProduct -> id, name, thumbnaiUrl -->
<!-- [PROPS] sku need to generate with API-->
<!-- shopData -> cityName, points-->
<!-- points -> name, address, available -->

<template>
  <VDialog v-model="isConfirmDialogOpen" max-width="1200px" persistent>
    <VCard>
      <!-- Заголовок модального окна -->
      <PreloaderCircular :size="25" v-if="isPreloader" class="my-6" />
      <div v-else>
        <VCardTitle class="d-flex justify-space-between align-center mt-4">
          <!-- Заголовок -->
          <span class="ml-4">Добавление продукта</span>

          <!-- Кнопка закрытия -->
          <VBtn
            variant="tonal"
            color="default"
            icon
            size="32"
            class="rounded mr-4"
            @click="closeDialog()"
          >
            <VIcon size="18" icon="tabler-x" />
          </VBtn>
        </VCardTitle>

        <!-- Основной контент -->
        <VCardText>
          <VRow v-if="!entityNotFound">
            <VCol>
              <!-- Переключатель магазинов -->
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
              <!-- Форма добавления продукта -->
              <VRow v-if="selectedShopId" class="mt-4">
                <VCol v-if="stage === 2" cols="12" md="12">
                  <VForm
                    ref="refForm"
                    v-model="isFormValid"
                    @submit.prevent="onSubmit"
                  >
                    <!-- Информация о продукте -->
                    <div class="d-flex align-center mb-4">
                      <ProductImage :img="props.thumbnaiUrl" />
                      <div class="text-sm ml-4">
                        <a
                          :href="`https://kaspi.kz/shop/p/p-${props.id}`"
                          class="text-link"
                          target="_blank"
                        >
                          {{ props.name }}
                        </a>
                        <div class="text-secondary mt-1">
                          {{ props.id }}
                        </div>
                      </div>
                    </div>

                    <!-- Поля формы -->
                    <div class="mb-4">
                      <VTextField
                        v-model="sku"
                        label="Артикул"
                        hint="Укажите желаемый артикул"
                        persistent-hint
                        :rules="[requiredValidator]"
                      />
                    </div>

                    <div>
                      <VTable class="border" dense>
                        <thead>
                          <tr>
                            <th>{{ $t('pages.product.form.price') }}</th>
                            <th>
                              {{ $t('pages.product.form.pickup-existance') }}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>
                              <VCheckbox
                                v-model="isGlobalPrice"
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
                            </td>
                            <td>
                              <VCheckbox
                                v-model="isAllPoints"
                                label="Все пункты"
                              />
                            </td>
                          </tr>
                          <tr v-for="(item, key) in shopData" :key="key">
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

                    <!-- Кнопки отправки -->
                    <div class="d-flex justify-space-between mt-4">
                      <SubmitBtn :preloader="isSendForm" />
                    </div>
                  </VForm>
                </VCol>
              </VRow>

              <div v-else class="text-sm mt-3 text-secondary">
                {{ $t('pages.product.form.select-shop-to-add-product') }}
              </div>
            </VCol>
          </VRow>

          <!-- Если сущность не найдена -->
          <VRow v-else>
            <VCol cols="12">
              <EntityNotFound />
            </VCol>
          </VRow>
        </VCardText>
      </div>
    </VCard>
  </VDialog>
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
