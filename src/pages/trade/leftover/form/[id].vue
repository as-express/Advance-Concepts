<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import DropZone from '@/views/components/file/DropZone.vue'
import { betweenValidator, minValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import FilePreview from '@/views/components/file-preview/FilePreview.vue'
import { MARGIN_TYPE } from '@/pages/trade/leftover/consts'

const currentRouter = useRouter()

interface PriceMappingField {
  name: string
  field: string
  value: number
  completed: boolean
}

interface FormData {
  type: string
  name: null | string
  minPrice: number
  maxPrice: number
  minQuantity: number
  preOrder: number
  file: any | null
  link: null | string
  mappingFields: PriceMappingField[] | null
  marginType: string
  margin: number
  rule: any
  dottedPoints: boolean
}

const formData = ref<FormData>({
  type: 'file',
  name: null,
  file: null,
  link: null,
  minPrice: 0,
  maxPrice: 3000000,
  minQuantity: 0,
  preOrder: 0,
  mappingFields: null,
  marginType: 'marginPercent',
  margin: 0,
  rule: [],
  dottedPoints: false,
})

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloaderFile = ref(false)
const isPreloader = ref(false)

const {
  sendGet,
  sendPostFormData,
} = senderRequest()

const sendForm = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendPostFormData('leftover/form', formData.value)
  if (requestStatus)
    return currentRouter.push('/trade/leftover/')

  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const previewPrice = ref([])
const completedFields = ref(false)

const updateMappingFields = (value: any) => formData.value.mappingFields = value

const getPreview = async () => {
  isPreloaderFile.value = true

  const payload: any = {
    type: formData.value.type,
  }

  if (formData.value.type === 'file')
    payload.file = formData.value.file
  else payload.link = formData.value.link

  const { requestStatus, data } = <RequestResult> await sendPostFormData('leftover/get-preview', payload)
  if (requestStatus) {
    const { preview } = data

    previewPrice.value = preview
  }
  isPreloaderFile.value = false
}

const shopList = ref([])

const fetchShops = async () => {
  const { requestStatus, data } = <RequestResult> await sendGet('leftover/get-shops-and-points', formData.value)
  if (requestStatus)
    shopList.value = data.list
}

fetchShops()

const fileDropped = (file: File) => {
  console.log(file)
  formData.value.file = file
  getPreview()
  completedFields.value = false
}

const types = [
  {
    label: 'Файл',
    value: 'file',
  },
  {
    label: 'Ссылка на файл',
    value: 'link',
  },
]

const marginSuffix = ref('%')

watch(() => formData.value.marginType, newVal => {
  if (newVal === 'markupMoney')
    marginSuffix.value = '₸'
  else marginSuffix.value = '%'
})

const dottedPoints = ref<any>([])

watch(() => formData.value.dottedPoints, newVal => {
  dottedPoints.value = []
  if (!newVal)
    return
  shopList.value.forEach((shop: any) => {
    shop.shopPoints.forEach((point: any) => {
      if (formData.value.rule.includes(point.id)) {
        dottedPoints.value.push({
          name: point.name,
          field: point.id,
          value: -1,
          completed: false,
          isPoint: true,
        })
      }
    })
  })
})
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="10"
      offset="md-1"
    >
      <pre v-if="1 === 2">
      {{ formData.rule }} {{ dottedPoints }}
      </pre>
      <VForm
        ref="refForm"
        v-model="isFormValid"
        @submit.prevent="onSubmit"
      >
        <VCard title="Источник остатков">
          <VCardText>
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model.number="formData.name"
                  label="Название источника"
                  hint="Прайс поставщика, 1C, Мой склад и т.д"
                  persistent-hint
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol cols="12">
                <div class="text-h6 mb-2">
                  Правила публикации
                </div>
                <p class="text-sm mb-4 text-warning">
                  Выберите точки продаж, на которые хотите опубликовать товары
                </p>
                <div v-if="shopList.length">
                  <div
                    v-for="(shop, indexShop) in shopList"
                    :key="indexShop"
                  >
                    <div
                      class="font-weight-semibold"
                      :class="indexShop !== 0 ? 'mt-4' : ''"
                    >
                      <span class="text-secondary mr-1">Магазин:</span>
                      <span>{{ shop.name }}</span>
                    </div>
                    <div v-if="shop.shopPoints.length">
                      <div
                        v-for="(point, indexPoint) in shop.shopPoints"
                        :key="indexPoint"
                      >
                        <VCheckbox
                          v-model="formData.rule"
                          :value="point.id"
                          :label="`${point.name} - ${point.address}`"
                        />
                      </div>
                    </div>
                    <div
                      v-else
                      class="text-disabled mt-1"
                    >
                      У магазина отсутствуют точки продаж
                    </div>
                  </div>
                  <div v-if="formData.rule.length">
                    <VDivider class="mt-2 mb-2" />
                    <VCheckbox
                      v-model="formData.dottedPoints"
                      label="Для каждой точки продаж свои настройки в самом прайсе"
                    />
                    <p class="text-sm text-secondary mt-1 mb-0">
                      Если у Вас в прайсе содержится значение вкл / выкл для каждой точки, включите данный пункт.<br>
                      Система понимает для точек следующие значения 1 или 0, да или нет, yes или no.
                    </p>
                  </div>
                </div>
                <div
                  v-else
                  class="text-error"
                >
                  У Вас нет активных магазинов
                </div>
              </VCol>
            </VRow>
            <VDivider
              v-if="formData.rule.length"
              class="mt-6 mb-6"
            />
            <VRow v-if="formData.rule.length">
              <VCol
                cols="12"
                md="12"
              >
                <span>Тип</span>
                <VRadioGroup
                  v-model="formData.type"
                  inline
                >
                  <VRadio
                    v-for="radio in types"
                    :key="radio"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                v-if="formData.type === 'file'"
                cols="12"
              >
                <DropZone
                  :is-preloader="isPreloaderFile"
                  accept=".xlsx, .xls, .csv"
                  @file-dropped="fileDropped"
                />
              </VCol>
              <VCol
                v-else-if="formData.type === 'link'"
                cols="12"
              >
                <VTextField
                  v-model="formData.link"
                  label="Укажите ссылку на файл"
                  hint="Убедитесь что ссылка доступна и открывается в браузере. Разрешенный формат xlsx, xls, csv, JSON"
                  persistent-hint
                  :rules="[requiredValidator]"
                />
                <VBtn
                  v-if="formData.link"
                  class="mt-4"
                  variant="outlined"
                  color="warning"
                  size="small"
                  @click="getPreview"
                >
                  Проверить ссылку
                </VBtn>
              </VCol>
            </VRow>
            <VRow v-if="!isPreloaderFile">
              <VCol cols="12">
                <VRow v-if="(formData.file || formData.link) && !isPreloaderFile">
                  <VCol cols="12">
                    <FilePreview
                      v-model:completedFields="completedFields"
                      type="leftover"
                      :data="previewPrice"
                      :dotted-points="dottedPoints"
                      @update-mapping-fields="updateMappingFields"
                    />
                  </VCol>
                </VRow>
                <VRow v-if="completedFields">
                  <VCol cols="12">
                    <div class="text-h6 mt-3 mb-8">
                      Настройки прайса
                    </div>
                    <VTextField
                      v-model.number="formData.minPrice"
                      label="Самая дешевая цена"
                      hint="Товары дешевле будут проигнорированы"
                      persistent-hint
                      suffix="₸"
                      type="number"
                      :rules="[minValidator(formData.minPrice, 0), requiredValidator]"
                    />
                  </VCol>
                  <VCol cols="12">
                    <VTextField
                      v-model.number="formData.maxPrice"
                      label="Самая дорогая цена"
                      hint="Товары дороже будут проигнорированы"
                      persistent-hint
                      suffix="₸"
                      type="number"
                      :rules="[betweenValidator(formData.maxPrice, 200, 3000000), requiredValidator]"
                    />
                  </VCol>
                  <VCol
                    cols="12"
                  >
                    <VTextField
                      v-model.number="formData.minQuantity"
                      label="Минимально допустимое наличие"
                      hint="Товары с наличием менее указанного, будут проигнорированы"
                      persistent-hint
                      suffix="шт"
                      type="number"
                      :rules="[minValidator(formData.minQuantity, 0), requiredValidator]"
                    />
                  </VCol>
                  <VCol cols="12">
                    <VTextField
                      v-model.number="formData.preOrder"
                      label="Предзаказ"
                      hint="Вы можете указать количество дней предзаказа на весь прайс. В приоритете индивидуальный предзаказ у товара"
                      persistent-hint
                      suffix="дни"
                      type="number"
                      :rules="[betweenValidator(formData.preOrder, 0, 30), requiredValidator]"
                    />
                  </VCol>
                </VRow>
                <VRow v-if="completedFields">
                  <VCol cols="12">
                    <div class="text-h6 mt-4 mb-4">
                      Настройки маржинальности
                    </div>
                    <VRadioGroup
                      v-model="formData.marginType"
                      inline
                    >
                      <VRadio
                        v-for="radio in MARGIN_TYPE"
                        :key="radio"
                        :label="radio.label"
                        :color="radio.color"
                        :value="radio.value"
                      />
                    </VRadioGroup>
                  </VCol>
                  <VCol cols="12">
                    <VTextField
                      v-model.number="formData.margin"
                      label="Значение"
                      persistent-hint
                      :suffix="marginSuffix"
                      type="number"
                      :rules="[betweenValidator(formData.maxPrice, 100, 3000000), requiredValidator]"
                    />
                  </VCol>
                </VRow>
              </VCol>
            </VRow>
          </VCardText>
          <VDivider />
          <VRow>
            <VCol
              cols="12"
            >
              <VCardText class="d-flex justify-space-between">
                <BackFormBtn />
                <SubmitBtn
                  v-if="formData.rule.length && completedFields"
                  :preloader="isPreloader"
                />
              </VCardText>
            </VCol>
          </VRow>
        </VCard>
      </VForm>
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
  action: LeftoverForm
  subject: Leftover
  navActiveLink: trade-leftover
</route>
