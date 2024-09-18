<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
interface Props {
  shopId: number
  apiToken: string | null
  isKaspiReviewsOn: boolean
  isOrdersFunctionOn: boolean
  isSyncOrders: boolean
}

const isPreloader = ref(false)
const isDialogVisible = true
const isKaspiReviewsOn = ref()
const isOrdersFunctionOn = ref()
const isSyncOrders = ref()
const apiToken = ref()

const isSendPreloader = ref(false)

isKaspiReviewsOn.value = props.isKaspiReviewsOn
isOrdersFunctionOn.value = props.isOrdersFunctionOn
isSyncOrders.value = props.isSyncOrders

const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const close = () => {
  emit('close')
}

const sendApiKey = async () => {
  isSendPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendPost('/shop/set-api-token', {
      id: props.shopId,
      apiToken: apiToken.value,
    })
  )
  if (requestStatus) {
    emit('update')
    close()
  }

  isSendPreloader.value = false
}

const updateFunctions = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendPost('/shop/update-functions', {
      id: props.shopId,
      isKaspiReviewsOn: isKaspiReviewsOn.value,
      isOrdersFunctionOn: isOrdersFunctionOn.value,
      isSyncOrders: isSyncOrders.value,
    })
  )

  if (requestStatus) {
    emit('update')
  }
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="600">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Функция контроля остатков/KASPI отзывы</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText class="pa-0" style="max-height: 350px">
          <div v-if="!isPreloader" class="px-10 pt-2">
            <div
              v-if="props.apiToken === null"
              class="d-flex justify-space-between gap-3 mb-5"
            >
              <VTextField
                v-model:model-value="apiToken"
                label="Интеграционный ключ"
              />
              <SubmitBtn
                @click="sendApiKey"
                :preloader="isSendPreloader"
                btn-text="Сохранить"
              />
            </div>
            <div v-else class="text-success mb-5">
              Интеграционный ключ сохранен
            </div>
            <VSwitch
              v-model="isOrdersFunctionOn"
              label="Контроль остатков"
              @change="updateFunctions"
            />
            <VSwitch
              v-model="isKaspiReviewsOn"
              label="Отзывы KASPI"
              @change="updateFunctions"
            />
            <VSwitch
              v-model="isSyncOrders"
              label="Синхронизация заказов"
              @change="updateFunctions"
            />
          </div>
          <PreloaderCircular v-else />
        </VCardText>
        <VDivider />
        <VCardText v-if="!isPreloader" class="d-flex justify-end align-center">
          <VBtn color="secondary" variant="tonal" @click="close">
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
