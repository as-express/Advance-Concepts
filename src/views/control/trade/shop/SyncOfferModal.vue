<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'

interface Props {
  id: number
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const refVForm = ref<VForm>()
const isPreloader = ref(false)
const isDialogVisible = true

const formData = ref({
  id: null,
  isOnSale: true,
  sku: '',
})

const IS_ONSALE_TYPE = [
  {
    label: 'Выставить на продажу',
    value: true,
  },
  {
    label: 'Убрать с продаж',
    value: false,
  },
]

const close = () => emit('close')

const form = async () => {
  const { requestStatus } = <RequestResult> await sendPost('shop/product/one-product-sync', {
    shopId: props.id,
    isOneSale: formData.value.isOnSale,
    ...formData.value,
  })

  if (requestStatus)
    emit('update')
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
          <VCardTitle>Принудительно синхронизировать товар</VCardTitle>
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
                <div> Тип скидки </div>
                <VRadioGroup
                  v-model="formData.isOnSale"
                  inline
                >
                  <VRadio
                    v-for="radio in IS_ONSALE_TYPE"
                    :key="radio.label"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup>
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
                <SubmitBtn btn-text="Синхронизировать" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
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
