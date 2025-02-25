<script setup lang="ts">
import { ref } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'

const isOpen = ref(true)
const phones = ref([])
const isPreloader = ref(false)

const { sendGet, sendPost } = senderRequest()

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
}

interface Emit {
  (e: 'close'): void
}
const emit = defineEmits<Emit>()

const close = () => {
  emit('close')
}

const props = defineProps<{
  shop: IShop
}>()

const getPhones = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list-phones', { shopId: props.shop.id })
  )

  if (requestStatus) {
    phones.value = data.list
  }

  isPreloader.value = false
}

const selectPhone = async (phone: string) => {
  isPreloader.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/add-dispatch-phone', {
      shopId: props.shop.id,
      dispatchPhone: phone,
    })
  )

  if (requestStatus) {
    close()
  }

  isPreloader.value = false
}

getPhones()
</script>

<template>
  <VDialog v-model="isOpen" persistent width="500">
    <DialogCloseBtn @click="close" />
    <VCard class="px-5 py-6">
  <VCardTitle class="text-wrap text-h6">Выберите номер для рассылки</VCardTitle>

  <div v-if="isPreloader" class="text-center pa-10">
    <VProgressCircular indeterminate color="primary" />
  </div>

  <VList v-else class="mt-3">
    <VListItem 
      v-for="item in phones" 
      :key="item.phone" 
      class="mb-2 pa-3 rounded-sm border"
    >
      <VRow class="align-center">
        <!-- Phone & Status -->
        <VCol>
          <VListItemTitle class="font-weight-bold">
            {{ item.phone }}
          </VListItemTitle>
          <VListItemSubtitle 
            :class="{
              'text-success': item.status === 'active',
              'text-error': item.status === 'inactive'
            }"
          >
            {{ item.status === 'active' ? 'Активен' : 'Не активен' }}
          </VListItemSubtitle>
        </VCol>

        <!-- Button (kept on the right) -->
        <VCol class="text-right">
          <VBtn 
            :disabled="item.status === 'inactive' || item.isDispatchPhone" 
            :color="item.isDispatchPhone ? 'success' : 'primary'"
            @click="selectPhone(item.phone)"
          >
            {{ item.isDispatchPhone ? 'Выбран' : 'Выбрать' }}
          </VBtn>
        </VCol>
      </VRow>
    </VListItem>
  </VList>
</VCard>



  </VDialog>
</template>
