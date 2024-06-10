<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import { minValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

interface Props {
  partnerId: number | string
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const formData = ref({ sum: null })

const isPreloader = ref(false)
const isFormValid = ref(false)
const minLimit = ref()
const refForm = ref<VForm>()
const isDialogVisible = true

const { sendPost } = senderRequest()
const { sendGet } = senderRequest()

interface Emit {
  (e: 'close'): void
}

const initPay = async () => {
  const res = <RequestResult>(
    await sendPost('payment-default/init', { sum: Number(formData.value.sum) })
  )

  if (res && res.data?.url) window.location.href = res.data?.url

  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid) isPreloader.value = true
    await initPay()
  })
}

const fetch = async () => {
  const { data } = <RequestResult>(
    await sendGet('payment-default/get-min-limit', {})
  )

  minLimit.value = data
}

fetch()

const close = () => emit('close')
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Пополнить баланс</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText style="max-height: 350px">
          <VForm ref="refForm" v-model="isFormValid" @submit.prevent="onSubmit">
            <VRow>
              <VCol cols="12" md="12">
                <VTextField
                  v-model="formData.sum"
                  label="Сумма пополнения"
                  outlined
                  clearable
                  suffix="₸"
                  type="number"
                  :rules="[minValidator(formData.sum, minLimit)]"
                  placeholder="Напишите сумму пополнения в тенге"
                />
              </VCol>
            </VRow>
            <VRow>
              <VLabel for="payment-policy" class="pt-1" style="opacity: 1">
                <span class="me-1">Я согласен с</span>
                <RouterLink
                  :to="{ name: 'payment-policy' }"
                  class="text-primary"
                  target="_blank"
                >
                  политикой оплаты
                </RouterLink>
              </VLabel>
              <VCol cols="12" md="4">
                <SubmitBtn
                  :disabled="!isFormValid"
                  :preloader="isPreloader"
                  btn-text="Пополнить"
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>

        <VCardText class="d-flex justify-end align-center flex-wrap gap-3 pt-5">
          <VBtn color="secondary" variant="tonal" @click="close">
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
