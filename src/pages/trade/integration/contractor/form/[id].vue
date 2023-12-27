<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import DropZone from '@/views/components/file/DropZone.vue'
import { betweenValidator, maxValidator, minValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

interface PriceMappingField {
  name: string
  field: string
  value: number
  completed: boolean
}

interface FormData {
  name: null | string
  integrationTypeId: string
  config: {
    protocol: string
    protocolConfig: {
      link: null | string
    }
    priceConfig: {
      minPrice: number
      maxPrice: number
      minQuantity: number
      preOrder: number
      mappingFields: PriceMappingField | null
    }
  }
  file: any | null
}

const formData = ref<FormData>({
  integrationTypeId: 'lo',
  name: null,
  file: null,
  config: {
    protocol: 'file',
    protocolConfig: {
      link: null,
    },
    priceConfig: {
      minPrice: 0,
      maxPrice: 3000000,
      minQuantity: 1,
      preOrder: 0,
      mappingFields: null,
    },
  },

})

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const {
  sendPostFormData,
} = senderRequest()

const sendForm = async () => {
  const res = <RequestResult> await sendPostFormData('integration/form', formData.value)
  if (res.requestStatus) {

  }
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const fileDropped = (file: File) => {
  console.log(file)
  formData.value.file = file
}

const preview = [
  ['Название', 'Опт.цена', 'Цена', 'Мин.цена', 'Предзаказ'],
  ['IPhone 14', '500000', '600000', '550000', '2'],
  ['IPhone 13', '300000', '400000', '350000', '1'],
  ['IPhone 12', '200000', '300000', '250000', '0'],
]

const completedFields = ref(false)

const updateMappingFields = (value: any) => formData.value.config.priceConfig.mappingFields = value

const protocols = [
  {
    label: 'Файл',
    value: 'file',
  },
  {
    label: 'Ссылка на файл',
    value: 'link',
  },
]
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="8"
    >
      <VCard :title="'Прайс поставщика'">
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model.number="formData.name"
                  label="Название поставщика"
                  :hint="'Или название источника прайса'"
                  persistent-hint
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol cols="12">
                <VSelect
                  v-model="formData.config.protocol"
                  mandatory
                  item-title="label"
                  item-value="value"
                  :items="protocols"
                />
              </VCol>
              <VCol
                v-if="formData.config.protocol === 'file'"
                cols="12"
              >
                <DropZone @file-dropped="fileDropped" />
              </VCol>
              <VCol

                v-else-if="formData.config.protocol === 'link'"
                cols="12"
              >
                <VTextField
                  v-model="formData.config.protocolConfig.link"
                  label="Укажите ссылку на файл"
                  :hint="'Убедитесь что ссылка доступна и открывает в браузере'"
                  persistent-hint
                  suffix="₸"
                  :rules="[requiredValidator]"
                />
              </VCol>
            </VRow>

            <VRow v-if="formData.config.protocol === 'file' && formData.file">
              <VCol cols="12">

              </VCol>
            </VRow>
            <VRow v-if="completedFields">
              <VCol cols="12">
                <div class="font-weight-semibold mt-2 mb-6">
                  Настройки прайса (необязательно)
                </div>
                <VTextField
                  v-model.number="formData.config.priceConfig.minPrice"
                  label="Самая низкая цена"
                  :hint="'Товары дешевле будут проигнорированы'"
                  persistent-hint
                  suffix="₸"
                  type="number"
                  :rules="[minValidator(formData.config.priceConfig.minPrice, 0), requiredValidator]"
                />
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model.number="formData.config.priceConfig.maxPrice"
                  label="Самая высокая цена"
                  :hint="'Товары дороже будут проигнорированы'"
                  persistent-hint
                  suffix="₸"
                  type="number"
                  :rules="[betweenValidator(formData.config.priceConfig.maxPrice, 200, 3000000), requiredValidator]"
                />
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model.number="formData.config.priceConfig.minQuantity"
                  label="Минимально допустимое наличие"
                  :hint="'Товары с наличием менее указанного, будут проигнорированы'"
                  persistent-hint
                  suffix="шт"
                  type="number"
                  :rules="[minValidator(formData.config.priceConfig.minQuantity, 0), requiredValidator]"
                />
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model.number="formData.config.priceConfig.preOrder"
                  label="Предзаказ"
                  :hint="'Вы можете указать количество дней предзаказа на весь прайс'"
                  persistent-hint
                  suffix="дни"
                  type="number"
                  :rules="[betweenValidator(formData.config.priceConfig.preOrder, 0, 15), requiredValidator]"
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol
                cols="12"
                class="text-right"
              >
                <SubmitBtn />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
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
</route>
