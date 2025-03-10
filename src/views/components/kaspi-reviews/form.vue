<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

const { sendPost } = senderRequest()

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
  uniqueId: string
}

const isOpen = ref(true)
const isPreloader = ref(false)
const text = ref('')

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
      type: type.value,
    })
  )

  isPreloader.value = false

  close()
}

const placeholders = [
  {
    placeholder: '{{ firstname }}',
    title: 'Имя покупателя',
    dummy: 'Андрей',
  },
  {
    placeholder: '{{ links }}',
    title: 'Ссылки на отзывы',
    dummy:
      '\nГитара - https://kaspi.kz/shop/review/productreview?orderCode=123123132&productCode=123123123&rating=5',
  },
  {
    placeholder: '{{ shopName }}',
    title: 'Название магазина',
    dummy: 'Здесь_будет_название_вашего_магазина',
  },
  {
    placeholder: '{{ shopProductsLink }}',
    title: 'Все товары магазина',
    dummy: `https://kaspi.kz/shop/search/?q=:allMerchants:${props.shop.uniqueId}`,
  },
  {
    placeholder: '{{ products }}',
    title: 'Товары заказа',
    dummy: `Название товара, Количество: 1\nНазвание товара, Количество: 2 \nНазвание товара, Количество: 3`,
  },
  {
    placeholder: '{{ orderId }}',
    title: 'Номер заказа',
    dummy: `https://kaspi.kz/shop/search/?q=:allMerchants:${props.shop.uniqueId}`,
  },
]

const statuses = [
  {
    value: 'COMPLETED',
    label: 'Для выданных',
  },
  {
    value: 'CANCELLED',
    label: 'Для отмененных',
  },
  {
    value: 'APPROVED_BY_BANK',
    label: 'Для новых',
  },
  {
    value: 'POSTOMAT',
    label: 'Доставлен в Postomat'
  }
]

const example = ref('')
const type = ref('COMPLETED')

watch([text, type], ([newText, newType]) => {
  let updatedText = newText
  placeholders.forEach((placeHolder) => {
    updatedText = updatedText.replaceAll(
      placeHolder.placeholder,
      placeHolder.dummy,
    )
  })
  example.value = updatedText
  // if (newText.length > 0 && newType === 'COMPLETED') {
  //   example.value = updatedText + '. Не могли бы вы оставить отзыв по ссылке?'
  // } else {
  //   example.value = updatedText
  // }
})
</script>

<template>
  <VDialog v-model="isOpen" persistent width="600">
    <DialogCloseBtn @click="close" />
    <VCard class="px-3 py-5">
      <VCardTitle>Создание шаблона</VCardTitle>
      <div class="px-3">
        <VRadioGroup v-model="type" inline>
          <VRadio
            v-for="status in statuses"
            :key="status.value"
            :label="status.label"
            :value="status.value"
          />
        </VRadioGroup>
      </div>
      <VCol cols="12" md="12">
        <div class="app-textarea flex-grow-1" :class="$attrs.class">
          <VLabel class="mb-1 text-body-2 text-high-emphasis" text="Шаблон" />
          <div class="d-flex gap-4 flex-wrap">
            <VChip
              size="small"
              rounded="0"
              class="mb-1 bg-light-success"
              v-for="placeholder of placeholders"
              @click="text += placeholder.placeholder"
            >
              {{ placeholder.title }}
            </VChip>
          </div>
          <VTextarea variant="outlined" v-model="text" />
          <div class="mt-4">
            <VLabel
              class="mb-1 text-body-2 text-high-emphasis"
              text="Предварительный просмотр"
            />
            <VTextarea variant="outlined" v-model="example" :readOnly="true" />
          </div>
        </div>
      </VCol>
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
