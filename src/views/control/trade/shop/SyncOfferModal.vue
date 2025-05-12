<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

interface Props {
  id: number | undefined
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const notFoundMessage = ref(false)

const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const refVForm = ref<VForm>()
const product = ref(null)
const isPreloader = ref(false)
const isDialogVisible = true

const formData = ref({
  id: null,
  isOnSale: true,
  sku: '',
})

const IS_ONSALE_TYPE = [
  {
    label: 'На продаже',
    value: true,
  },
  {
    label: 'В архиве',
    value: false,
  },
]

const close = () => emit('close')

const form = async () => {
  notFoundMessage.value = false;
  isPreloader.value = true
  const {requestStatus, data} = <RequestResult> await sendPost('shop/product/one-product-sync', {
    shopId: props.id,
    ...formData.value,
  })

  if (requestStatus) {
    formData.value.sku = ''
    if( data.entity )product.value = data.entity
    else notFoundMessage.value = true;
  } 
  isPreloader.value = false
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        form()
    })
}
</script>

<template>
  <div>
    <VDialog
      v-model="isDialogVisible"
      scrollable
      persistent
      max-width="600"
    >
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Точечно синхронизировать товар</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText
          style="max-height: 350px;"
        >
        <VForm
            ref="refVForm"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol
                cols="12"
                md="12"
              >
                <!-- <VRadioGroup
                  v-model="formData.isOnSale"
                  inline
                >
                  <VRadio
                    v-for="radio in IS_ONSALE_TYPE"
                    :key="radio.label"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup> -->
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.sku"
                  label="SKU - артикул"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
                class="d-flex gap-4"
              >
                <SubmitBtn :preloader="isPreloader" btn-text="Синхронизировать" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VDivider />
        <VCard  v-if="product" class="flex flex-col gap-1 my-3 mx-4 rounded border border-slate-500 py-2 px-4">
            <div > Артикул: <b>{{ product.sku }}</b></div>
            <div > Название: <b>{{ product.masterTitle }}</b></div>
            <div > Продукт ID: <b>{{ product.productId }}</b></div>
            <div :class="product.isOnSale? 'text-green-400': 'text-red-400'"> {{ product.isOnSale? "на продаже": "в архиве"}}</div>  
        </VCard>
        <div class="text-red-400 w-full text-center my-3" v-if="notFoundMessage"> Не найдено </div>
        <div
          v-else
          class="my-3 mx-4 min-h-[150px] border border-dashed border-gray-300 rounded"
        >
        <div v-if="isPreloader" class="text-center pa-10">
          <VProgressCircular indeterminate color="primary" />
        </div>
        </div>
        <VDivider />

        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end"
        >
          <VBtn
            color="secondary"
            variant="tonal"
            @click="close"
          >
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
