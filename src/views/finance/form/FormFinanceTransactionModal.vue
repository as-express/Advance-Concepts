<script setup lang="ts">
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import type { VForm } from 'vuetify/components'

import { requiredValidator } from '@validators'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import FinanceItem from '@/views/finance/components/FinanceItem.vue'
import type { TransactionInfo } from '@/views/finance/consts'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

interface Props {
  isDrawerOpen: boolean
  transactionInfo: TransactionInfo
  id: number
  fromId: number
  toId: number
}

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const isDialogVisible = true

const {
  sendPost,
} = senderRequest()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isSendForm = ref(false)

const transactionInfo = ref()

const initTransaction = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendPost('finance-transaction/init', {
    fromId: props.fromId,
    toId: props.toId,
  })

  if (requestStatus)
    transactionInfo.value = data.info

  isPreloader.value = false
}

const getTitle = () => {
  if (transactionInfo.value.type === 'expense')
    return 'Расход'
  if (transactionInfo.value.type === 'coming')
    return 'Доход'

  return 'Перемещение'
}

const sum = ref()
const comment = ref()

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus, data } = <RequestResult> await sendPost('finance-transaction/create', {
    fromId: props.fromId,
    toId: props.toId,
    sum: sum.value,
    type: transactionInfo.value.type,
    comment: comment.value,
  })

  if (requestStatus) {
    emit('update')
    emit('close')
  }

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      return sendForm()
  })
}

const close = () => {
  emit('close')
}

initTransaction()
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    scrollable
    persistent
    max-width="500"
  >
    <DialogCloseBtn @click="close" />
    <VForm
      ref="refForm"
      v-model="isFormValid"
      @submit.prevent="onSubmit"
    >
      <VCard flat>
        <VCardItem
          v-if="!isPreloader"
          class="pb-5"
        >
          <VCardTitle>{{ getTitle() }}</VCardTitle>
        </VCardItem>
        <VCardText>
          <VRow v-if="!isPreloader">
            <VCol
              cols="12"
            >
              <div class="d-flex justify-center align-center gap-6">
                <FinanceItem
                  :item="transactionInfo.from"
                  :view-balance="transactionInfo.from.type === 'wallet'"
                />
                <VIcon icon="tabler-arrow-big-right-line" />
                <FinanceItem
                  :item="transactionInfo.to"
                  :view-balance="transactionInfo.to.type === 'wallet'"
                />
              </div>
            </VCol>
            <VCol cols="12">
              <VTextField
                v-model.number="sum"
                :rules="[requiredValidator]"
                label="Сумма"
                type="number"
              />
            </VCol>

            <VCol cols="12">
              <VTextField
                v-model="comment"
                type="text"
                label="Примечание"
              />
            </VCol>
          </VRow>
          <div
            v-else
            class="d-flex justify-center align-center pa-6"
          >
            <VProgressCircular
              rounded
              indeterminate
              color="primary"
              :height="10"
              :model-value="75"
            />
          </div>
        </VCardText>
        <VDivider />

        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end flex-wrap gap-3 pt-5"
        >
          <SubmitBtn
            btn-text="Отправить"
            :preloader="isSendForm"
          />
          <VBtn
            color="secondary"
            variant="tonal"
            @click="close"
          >
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VForm>
  </VDialog>
</template>
