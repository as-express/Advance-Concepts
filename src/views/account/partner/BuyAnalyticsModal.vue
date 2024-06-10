<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import { betweenValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
interface Props {
  id: number
  totalPrice: number
}
const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'close'): void
  (e: 'updateRows'): void
}

const isDialogVisible = ref(true)
const isPreloader = ref(false)
const isPreloaderForm = ref(false)
const isConfirmBuyDialogOpen = ref(false)
const {
  sendGet,
  sendPost,
} = senderRequest()
const totalPrice = ref(props.totalPrice)

const close = () => {
  emit('close')
}

const refVForm = ref<VForm>()

const sendForm = async () => {
  isPreloaderForm.value = true
  const { requestStatus } = <RequestResult> await sendPost('product-analytics/buy', {})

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

const onBuy = async () => {
  const link = totalPrice.value !== 0 ? 'product-analytics/buy' : 'product-analytics/start-test';
  
  isPreloaderForm.value = true
  const { requestStatus } = <RequestResult> await sendGet(link, {})

  if (requestStatus) {
    emit('updateRows')
    close()
  }

  isPreloaderForm.value = false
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
          <VCardTitle v-if="totalPrice === 0">Тестовый период на услугу "Аналитика товаров"</VCardTitle>
          <VCardTitle v-if="totalPrice !== 0">Покупка доступа на Аналитику товаров"</VCardTitle>
        </VCardItem>

        <VDivider />
        <VCardText>
          <VRow v-if="!isPreloader">
            <VCol cols="12">
              <p v-if="totalPrice === 0">Учитывая, что вы используете наш сервис - мы готовы предложить вам тестовый период на 3 дня использования аналитики!</p>
              <p v-if="totalPrice === 30000">Учитывая, что вы используете наш сервис - вам это будет стоить 30000 тенге</p>
              <p v-if="totalPrice === 50000">Мы предлагаем вам доступ за 50000 тенге</p>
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
          <VBtn
            btn-text="Купить"
            variant="flat"
            :preloader="isPreloaderForm"
             @click="isConfirmBuyDialogOpen = true"
          >Купить</VBtn>
          <ConfirmationDialog
            v-model:isDialogVisible="isConfirmBuyDialogOpen"
            confirmation-msg="Подтвердите покупку"
            @confirm="onBuy()"
          />
          <VBtn
            color="secondary"
            variant="tonal"
            @click="close"
          >Закрыть</VBtn>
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

.custom-option {
  cursor: pointer;
  padding: 1rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>
