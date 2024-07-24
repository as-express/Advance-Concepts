<script setup lang="ts">
import { ref } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

const { sendGet, sendPost } = senderRequest()

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
}

const isOpen = ref(true)
const isPreloader = ref(false)
const text = ref()

interface Emit {
  (e: 'close'): void
}
const emit = defineEmits<Emit>()

const props = defineProps<{
  shop: IShop
}>()

const close = () => {
  emit('close')
}

const saveTemplate = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendPost('/shop/create-template-message', {
      shopId: props.shop.id,
      text: text.value,
    })
  )

  isPreloader.value = false

  close()
}
</script>

<template>
  <VDialog v-model="isOpen" persistent width="600">
    <DialogCloseBtn @click="close" />
    <VCard class="px-3 py-5">
      <VCardItem class="pb-5">
        <VCardTitle>Создание шаблона</VCardTitle>
      </VCardItem>
      <VTextField v-model="text" label="Введите шаблон сообщения" />
      <SubmitBtn
        class="mt-6"
        :preloader="isPreloader"
        btn-text="Добавить"
        width="200"
        @click="saveTemplate"
      />
    </VCard>
  </VDialog>
</template>

<style scoped>
.pointer:hover {
  transition: 0.4s;
  cursor: pointer;
}
</style>
