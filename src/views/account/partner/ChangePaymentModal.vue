<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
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

  const { requestStatus, data } = <RequestResult> await sendGet('/control/finance/wallet/get-list', {})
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

  const { requestStatus } = <RequestResult> await sendPost('/control/partner/update-payment', {
    newMonthPayment: sum.value,
    selectedPartner: props.id,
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
    :content-class="'overflow-auto'"
  >
    <DialogCloseBtn @click="close" class="dialog-close-btn"/>
    <VForm
      ref="refVForm"
      @submit.prevent="onSubmit"
    >
      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Изменение месячной оплаты партнера #{{ $props.id }}</VCardTitle>
        </VCardItem>

        <VDivider />
        <VCardText>
          <VRow v-if="!isPreloader">
            <VCol cols="12">
              <p>Укажите новую месячную оплату</p>
              <VTextField
                v-model.number="sum"
                type="number"
                :label="$t('Сумма оплаты')"
                :rules="[requiredValidator, betweenValidator(sum, 1, 10000000)]"
              />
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
          class="d-flex justify-end flex-wrap gap-3 pt-1"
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

<style lang="scss" scoped>
.custom-radio-options {
  .v-selection-control-group {
    inline-size: 100%;
  }
}

.dialog-close-btn {
  margin-right: 10px; 
  margin-top: 10px;
}

.custom-option {
  cursor: pointer;
  padding: 1rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>
