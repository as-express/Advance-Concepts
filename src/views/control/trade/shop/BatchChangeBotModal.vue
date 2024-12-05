<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import axios from 'axios'

interface Props {
  id: number
}

const isPreloader = ref(false)

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const notFoundMessage = ref(false)

const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const isDialogVisible = ref(true)
const close = () => {
  emit('close')
}

const turnOnBot = async () => {
  isPreloader.value = true

  await sendPost('/control/shop/change-bot-enabled', {
    shopId: props.id,
    isBotEnabled: true,
  })

  isPreloader.value = false

  close()
}

const turnOff = async () => {
  isPreloader.value = true

  await sendPost('/control/shop/change-bot-enabled', {
    shopId: props.id,
    isBotEnabled: false,
  })

  isPreloader.value = false
  close()
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="600">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Включить/Выключить бота на всех товарах</VCardTitle>
        </VCardItem>
        <div class="d-flex pa-4 gap-4">
          <SubmitBtn
            :preloader="isPreloader"
            btn-text="Включить"
            @click="turnOnBot"
          />
          <SubmitBtn
            :preloader="isPreloader"
            btn-text="Выключить"
            color="error"
            @click="turnOff"
          />
        </div>
      </VCard>
    </VDialog>
  </div>
</template>
