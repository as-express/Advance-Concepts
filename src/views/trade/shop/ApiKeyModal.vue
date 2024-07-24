<script lang="ts" setup>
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
  shopName: string
}

const isPreloader = ref(false)
const isDialogVisible = true
const apiToken = ref()

const isSendPreloader = ref(false)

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
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="600">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle
            >Сохранение API ключа для магазина "{{
              props.shopName
            }}"</VCardTitle
          >
        </VCardItem>
        <VDivider />
        <VCardText class="pa-0" style="max-height: 350px">
          <div v-if="!isPreloader" class="px-10 pt-2">
            <div v-if="!props.apiToken" class="d-flex flex-column">
              <div class="d-flex justify-space-between gap-3 mb-5">
                <VTextField
                  v-model:model-value="apiToken"
                  label="API ключ"
                />
                <SubmitBtn
                  @click="sendApiKey"
                  :preloader="isSendPreloader"
                  btn-text="Сохранить"
                />
              </div>
              <div>
                <a
                  href="https://guide.kaspi.kz/partner/ru/shop/api/general/q3196"
                  target="_blank"
                  rel="noopener noreferrer"
                  >Инструкция по получению API ключа</a
                >
              </div>
            </div>
            <div v-else class="text-success mb-5">
              API ключ сохранен
            </div>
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
