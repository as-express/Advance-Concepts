<script setup lang="ts">
import { ref, watch } from 'vue'
import senderRequest from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import DialogCloseBtn from '../../../@core/components/DialogCloseBtn.vue'

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
  uniqueId: string
}

interface ITemplate {
  id: number
  shopId: number
  text: string
  type: string
}

interface Emit {
  (e: 'close'): void
}

const props = defineProps<{
  shop: IShop
  template: ITemplate
}>()

const emit = defineEmits<Emit>()
const { sendPost } = senderRequest()
const isPreloader = ref(false)
const text = ref(props.template.text || '')
const example = ref('')
const type = ref(props.template.type || 'COMPLETED')

const close = () => {
  emit('close')
}

const updateTemplate = async () => {
  isPreloader.value = true

  await sendPost('/shop/update-template-message', {
    id: props.template.id,
    shopId: props.shop.id,
    text: text.value,
    type: type.value,
  })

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
    dummy:
      'Название товара, Количество: 1\nНазвание товара, Количество: 2 \nНазвание товара, Количество: 3',
  },
  {
    placeholder: '{{ orderId }}',
    title: 'Номер заказа',
    dummy: '123456787',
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
    label: 'Доставлен в Postomat',
  },
]

const toggleChange = (newText: string) => {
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
}

toggleChange(props.template.text)

watch([text, type], ([newText]) => {
  toggleChange(newText)
})
</script>

<template>
  <VBtn icon class="v-dialog-back-btn" @click="close">
    <VIcon icon="mdi-arrow-left" />
  </VBtn>

  <VCard class="px-3 py-5 gap-2">
    <VCardTitle>Редактирование шаблона</VCardTitle>
    <VRadioGroup v-model="type" inline>
      <VRadio
        v-for="status in statuses"
        :key="status.value"
        :label="status.label"
        :value="status.value"
      />
    </VRadioGroup>
    <VLabel class="text-body-2 text-high-emphasis" text="Шаблон" />
    <div class="d-flex gap-2 flex-wrap">
      <VChip
        v-for="placeholder of placeholders"
        :key="placeholder.placeholder"
        size="small"
        rounded="0"
        class="bg-light-success"
        @click="text += placeholder.placeholder"
      >
        {{ placeholder.title }}
      </VChip>
    </div>
    <VTextarea v-model="text" variant="outlined" />
    <div class="mt-4">
      <VLabel
        class="text-body-2 text-high-emphasis"
        text="Предварительный просмотр"
      />
      <VTextarea v-model="example" variant="outlined" read-only="true" />
    </div>

    <SubmitBtn
      class="mt-4"
      :preloader="isPreloader"
      btn-text="Редактировать"
      width="200"
      @click="updateTemplate"
    />
  </VCard>
</template>

<style scoped lang="scss">
.pointer:hover {
  transition: 0.4s;
  cursor: pointer;
}

.v-dialog-back-btn {
  position: absolute;
  z-index: 1;
  border-radius: 0.375rem;
  background-color: rgb(var(--v-theme-surface)) !important;
  block-size: 2rem;
  color: rgba(var(--v-theme-on-surface), var(--v-disabled-opacity)) !important;
  inline-size: 2rem;
  inset-block-start: 0;
  inset-inline-start: 0;
  transform: translate(-0.5rem, -0.5rem);
}
</style>
