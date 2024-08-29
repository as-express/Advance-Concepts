<script setup lang="ts">
import { ref } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'

const isOpen = ref(true)
const phones = ref([])
const isPreloader = ref(false)

const { sendGet } = senderRequest()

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

getPhones()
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
                <BaseFormatDate
                  v-if="item.lastSentDate"
                  class="font-weight-medium"
                  :date="item.lastSentDate"
                />
                <span v-else class="text-info">Нет</span>
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCol>
    </VCard>
  </VDialog>
</template>
