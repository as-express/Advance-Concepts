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
  <VDialog v-model="isOpen" persistent width="600">
    <DialogCloseBtn @click="close" />
    <VCard class="px-3 py-5">
      <VCardTitle class="text-wrap">Выберите номер для рассылки</VCardTitle>
      <div v-if="isPreloader" class="text-center pa-10">
        <VProgressCircular indeterminate color="primary" />
      </div>
      <VCol v-else cols="12" md="12">
        <VTable>
          <tbody>
            <tr v-for="item in phones" :key="item.phone">
              <td>{{ item.phone }}</td>
              <td>
                <VBtn 
                  :disabled="item.status === 'inactive' || item.isDispatchPhone" 
                  :color="item.isDispatchPhone ? 'success' : 'primary'"
                  @click="selectPhone(item.phone)"
                >
                  {{ item.isDispatchPhone ? 'Выбран' : 'Выбрать' }}
                </VBtn>
                <p 
                  class="text-caption mt-1"
                  :class="{
                    'text-success': item.status === 'active',
                    'text-error': item.status === 'inactive'
                  }"
                >
                  {{ item.status === 'active' ? 'активен' : 'не активен' }}
                </p>  
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCol>
    </VCard>
  </VDialog>
</template>
