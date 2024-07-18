<script setup lang="ts">
import { ref, onMounted } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import InputEditable from '@/views/components/editable/InputEditable.vue'

const { sendGet } = senderRequest()

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
}

interface IMessageTemplate {
  id: number
  text: string
}

interface Emit {
  (e: 'close'): void
}
const emit = defineEmits<Emit>()

const props = defineProps<{
  shop: IShop
}>()

const isOpen = ref(true)

const isTemplatesPreloader = ref(true)
const isTemplatesSuccessfullLoaded = ref(false)
const templates = ref<IMessageTemplate[]>([])
const shop = props.shop
const isAttachingPreloader = ref(false)
const selectedTemplateId = ref<number>()

const close = () => {
  emit('close')
}

const fetchTemplates = async () => {
  isTemplatesPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('/shop/get-templates-list', { id: props.shop.id })
  )

  if (requestStatus) {
    templates.value = data.list
    isTemplatesSuccessfullLoaded.value = true
  } else {
    isTemplatesSuccessfullLoaded.value = false
  }

  isTemplatesPreloader.value = false
}

onMounted(() => {
  fetchTemplates()
})

const onAttach = async (template: IMessageTemplate) => {
  selectedTemplateId.value = template.id
  isAttachingPreloader.value = true

  const { requestStatus, data } = <RequestResult>await sendGet('api', {})

  if (requestStatus) {
    if (data) {
      shop.messageTemplate = template
    }
  }

  selectedTemplateId.value = undefined
  isAttachingPreloader.value = false
}
</script>

<template>
  <VDialog v-model="isOpen" persistent width="600">
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="close" />
    <!-- Dialog Content -->
    <VCard class="px-3 py-5">
      <VCardItem class="pb-5">
        <VCardTitle>Список шаблонов сообщений</VCardTitle>
      </VCardItem>
      <VList lines="one">
        <VListItem
          v-for="(template, index) in templates"
          :key="index"
          class="border-md pb-6 pr-0"
          rounded-lg
        >
          <div class="d-flex justify-end pointer">
            <VIcon color="error">mdi-delete</VIcon>
          </div>
          <InputEditable
            field="text"
            :payload="{ text: template.text }"
            format="text"
            :value="template.text"
          />
        </VListItem>
      </VList>
    </VCard>
  </VDialog>
</template>

<style scoped>
.pointer:hover {
  transition: 0.4s;
  cursor: pointer;
}
</style>
