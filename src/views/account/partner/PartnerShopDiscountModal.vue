<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import { betweenValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

interface Props {
  id: number
}
const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'close'): void
  (e: 'updateRows'): void
}

const isDialogVisible = ref(true)
const isPreloader = ref(true)
const isPreloaderForm = ref(false)

const {
  sendGet,
  sendPost,
} = senderRequest()

const selectedWalletId = ref(null)
const sum = ref(null)
const isBonus = ref(false)
const comment = ref('')
const walletList = ref([])

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('finance/wallet/get-list', {})
  if (requestStatus) {
    const { list } = data

    if (list)
      walletList.value = list
  }
  isPreloader.value = false
}

fetchList()

const close = () => {
  emit('close')
}

const refVForm = ref<VForm>()

const sendForm = async () => {
  isPreloaderForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('finance/transaction/refill-partner-balance', {
    walletId: selectedWalletId.value,
    sum: sum.value,
    isBonus: isBonus.value,
    comment: comment.value,
    transactionPartnerId: props.id,
  })

  if (requestStatus) {
    emit('updateRows')
    close()
  }

  isPreloaderForm.value = false
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        return sendForm()
    })
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    scrollable
    persistent
    max-width="600"
  >
    <DialogCloseBtn @click="close" />
    <VForm
      ref="refVForm"
      @submit.prevent="onSubmit"
    >
      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Настройка скидки для магазина</VCardTitle>
        </VCardItem>

        <VDivider />
        <VCardText>
          <VRow v-if="!isPreloader">
            <VCol cols="12">

            </VCol>
          </VRow>
          <PreloaderCircular
            v-else
            class="pa-4"
          />
        </VCardText>

        <VDivider />

        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end flex-wrap gap-3 pt-5"
        >
          <SubmitBtn
            btn-text="Сохранить"
            :preloader="isPreloaderForm"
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
