<script setup lang="ts">
import { ref } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

const isOpen = ref(true)
const phones = ref([])
const isPreloader = ref(false)
const whatsappChannelId = ref()

const { sendGet, sendPost } = senderRequest()

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
}

const isConfirmDialogOpen = ref(false)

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

getPhones()

const deleteNumber = async () => {
  const payload: any = { shopId: props.shop.id }
  if (whatsappChannelId.value)
    payload.whatsappChannelId = whatsappChannelId.value

  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/delete-whatsapp-number', payload)
  )
  getPhones()
}

const openDeleteDialgog = (id: number) => {
  whatsappChannelId.value = id
  isConfirmDialogOpen.value = true
}
</script>

<template>
  <VDialog v-model="isOpen" persistent width="600">
    <DialogCloseBtn @click="close" />
    <VCard class="px-3 py-5">
      <VCardTitle>Номера магазина {{ props.shop.name }}</VCardTitle>
      <div v-if="isPreloader" class="text-center pa-10">
        <VProgressCircular indeterminate color="primary" />
      </div>
      <VCol v-else cols="12" md="12">
        <VTable>
          <thead>
            <tr>
              <th class="text-left">Телефон</th>
              <th class="text-left">Статус</th>
              <th class="text-left">Последняя отправка</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in phones" :key="item.phone">
              <td>{{ item.phone }}</td>
              <td
                :class="
                  item.status === 'active' ? 'text-success' : 'text-error'
                "
              >
                {{
                  item.status === 'active' ? 'Авторизован' : 'Не авторизован'
                }}
              </td>
              <td>
                <div class="d-flex gap-4">
                  <BaseFormatDate
                    v-if="item.lastSentDate"
                    class="font-weight-medium"
                    :date="item.lastSentDate"
                  />
                  <span v-else class="text-info">Нет</span>
                  <div>
                    <VBtn
                      size="x-small"
                      color="error"
                      @click="openDeleteDialgog(item.id)"
                    >
                      <v-icon>mdi-delete</v-icon>
                    </VBtn>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCol>
    </VCard>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmDialogOpen"
      confirmation-msg="Удалить номер?"
      @confirm="deleteNumber"
    />
  </VDialog>
</template>
