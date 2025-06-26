<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

interface Props {
  shopId: number
  quantityControlMode: string
}

interface Emit {
  (e: 'close'): void
  (e: 'update', val: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const isPreloader = ref(false)
const isDialogVisible = ref(true)
const controlQuantityMode = ref(props.quantityControlMode)
const isSendPreloader = ref(false)

const { sendPost } = senderRequest()

const close = () => {
  emit('close')
}

const saveQuantityControlMode = async () => {
  isSendPreloader.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('/shop/update-option', {
      id: props.shopId,
      controlQuantityMode: controlQuantityMode.value,
    })
  )
  if (requestStatus) {
    emit('update', controlQuantityMode.value)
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
          <VCardTitle>Режим управления остатками</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText class="pa-0" style="max-height: 350px">
          <div v-if="!isPreloader" class="px-10 pt-2">
            <VRadioGroup v-model="controlQuantityMode">
              <VRadio label="По городам" value="CITY"></VRadio>
              <VRadio label="По складам" value="POINT"></VRadio>
            </VRadioGroup>
          </div>
          <PreloaderCircular v-else />
        </VCardText>
        <VDivider />
        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end align-center gap-4"
        >
          <VBtn color="secondary" variant="tonal" @click="close">
            Закрыть
          </VBtn>
          <SubmitBtn
            :preloader="isSendPreloader"
            btn-text="Сохранить"
            @click="saveQuantityControlMode"
          >
          </SubmitBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
