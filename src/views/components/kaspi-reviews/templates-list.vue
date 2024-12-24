<script setup lang="ts">
import { ref, onMounted } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

const { sendGet, sendPost } = senderRequest()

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
const selectedTemplateId = ref<number>()
const isConfirmationDialogVisible = ref(false)

const close = () => {
  emit('close')
}

const fetchTemplates = async () => {
  isTemplatesPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('/shop/get-templates-list', {
      id: props.shop.id,
      type: type.value,
    })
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

const openDialog = (id: number) => {
  selectedTemplateId.value = id
  isConfirmationDialogVisible.value = true
}

const confirm = async (confirm: boolean) => {
  if (!confirm) return

  await sendPost('/shop/delete-template-message', {
    id: selectedTemplateId.value,
  })

  isConfirmationDialogVisible.value = false
  fetchTemplates()
}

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

const type = ref('COMPLETED')

watch(type, () => {
  fetchTemplates()
})
</script>

<template>
  <VDialog v-model="isOpen" persistent width="600">
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="close" />
    <!-- Dialog Content -->
    <VCard class="px-3 py-5">
      <VCardTitle>Список шаблонов сообщений</VCardTitle>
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
      <VList lines="one" class="d-flex flex-column gap-3 pl-3">
        <VListItem
          v-for="(template, index) in templates"
          :key="index"
          class="border-md pb-6 pr-0"
          rounded
        >
          <div class="d-flex justify-end pointer">
            <VIcon @click="openDialog(template.id)" color="error"
              >mdi-delete</VIcon
            >
          </div>
          <!-- <InputEditable
            field="text"
            :payload="{ text: template.text, id: template.id }"
            format="text"
            api="/shop/edit-template-message"
            :value="template.text"
            @update:value="fetchTemplates"
          /> -->
          <!-- <VTextarea
            v-model="template.text"
            :readOnly="true"
            auto-grow
            :rows="1"
            class="fixed-size-textarea"
          /> -->
          <div>
            {{ template.text }}
          </div>
        </VListItem>
      </VList>
    </VCard>
    <ConfirmationDialog
      confirmation-msg="Вы уверены что хотите удалить данный шаблон"
      :is-dialog-visible="isConfirmationDialogVisible"
      :persistent-prop="true"
      @cancel="isConfirmationDialogVisible = false"
      @confirm="confirm"
    />
  </VDialog>
</template>

<style scoped>
.pointer:hover {
  transition: 0.4s;
  cursor: pointer;
}

.fixed-size-textarea {
  resize: none; /* Запрещает изменение размера */
  overflow: hidden; /* Скрывает скроллбары */
}
</style>
