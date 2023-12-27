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

const {
  sendGet,
  sendPost,
} = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const refVForm = ref<VForm>()
const isPreloader = ref(false)
const isDialogVisible = true

const formData = ref({
  id: null,
  type: 'PERCENT',
  value: 0,
})

const DISCOUNT_TYPES = [
  {
    label: 'В процентах',
    value: 'PERCENT',
  },
  {
    label: 'В деньгах',
    value: 'MONEY',
  },

]

const close = () => {
  emit('close')
}

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('control/discount/get', {
    shopId: props.id,
  })

  if (requestStatus && data.entity) {
    formData.value.id = data.entity.id
    formData.value.type = data.entity.type
    formData.value.value = data.entity.value
  }

  isPreloader.value = false
}

fetch()

const form = async () => {
  const { requestStatus } = <RequestResult> await sendPost('control/discount/form', {
    shopId: props.id,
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

const deleteDiscount = async () => {
  const { requestStatus } = <RequestResult> await sendPost('control/discount/delete', {
    id: formData.value.id,
  })

  if (requestStatus)
    emit('update')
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
          <VCardTitle>Настройка скидки для магазина</VCardTitle>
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
                <div>
                  Тип скидки
                </div>
                <VRadioGroup
                  v-model="formData.type"
                  inline
                >
                  <VRadio
                    v-for="radio in DISCOUNT_TYPES"
                    :key="radio"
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
                  v-model.number="formData.value"
                  type="number"
                  label="Скидка"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
                class="d-flex gap-4"
              >
                <SubmitBtn btn-text="Сохранить" />
                <VBtn
                  v-if="formData.id"
                  color="error"
                  @click="deleteDiscount"
                >
                  Удалить скидку
                </VBtn>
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
