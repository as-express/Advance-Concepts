<script setup lang="ts">
import { onMounted, ref } from 'vue'
import senderRequest, { type RequestResult } from '@/shared/request'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'

interface IShop {
  id: number
  name: string
  createdDate: Date
  messageTemplate: any
}

interface ITemplate {
  id: number
  shopId: number
  text: string
  type: string
}

interface Emit {
  (e: 'close'): void
  (e: 'openCreate'): void
  (e: 'openUpdate', template: ITemplate): void
}

const props = defineProps<{
  shop: IShop
}>()

const emit = defineEmits<Emit>()
const { sendGet, sendPost } = senderRequest()

const type = ref('COMPLETED')
const isTemplatesPreloader = ref(true)
const isTemplatesSuccessfullLoaded = ref(false)
const templates = ref<ITemplate[]>([])
const selectedTemplateId = ref<number>()
const isConfirmationDialogVisible = ref(false)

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
  } else isTemplatesSuccessfullLoaded.value = false

  isTemplatesPreloader.value = false
}

onMounted(() => {
  fetchTemplates()
})

const openDeleteDialog = (id: number) => {
  selectedTemplateId.value = id
  isConfirmationDialogVisible.value = true
}

const openCreateDialog = () => {
  emit('openCreate')
}

const openUpdateDialog = (template: ITemplate) => {
  emit('openUpdate', template)
}

const deleteConfirm = async (isConfirm: boolean) => {
  if (!isConfirm) return

  await sendPost('/shop/delete-template-message', {
    id: selectedTemplateId.value,
  })

  isConfirmationDialogVisible.value = false
  fetchTemplates()
}

watch(type, () => {
  fetchTemplates()
})
</script>

<template>
  <!-- Dialog Content -->
  <VCard class="px-3 py-5">
    <VCardTitle class="d-flex justify-between align-center whitespace-normal">
      Список шаблонов сообщений
      <VBtn size="small" color="light-success" @click="openCreateDialog">
        Добавить
      </VBtn>
    </VCardTitle>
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
        class="border-md pb-6"
        rounded
      >
        <div class="d-flex justify-end gap-2 m-2">
          <VIcon @click="openUpdateDialog(template)"> mdi-edit </VIcon>
          <VIcon color="error" @click="openDeleteDialog(template.id)">
            mdi-delete
          </VIcon>
        </div>
        <!--
          <InputEditable
          field="text"
          :payload="{ text: template.text, id: template.id }"
          format="text"
          api="/shop/edit-template-message"
          :value="template.text"
          @update:value="fetchTemplates"
          />
        -->
        <!--
          <VTextarea
          v-model="template.text"
          :readOnly="true"
          auto-grow
          :rows="1"
          class="fixed-size-textarea"
          />
        -->
        <div>
          {{ template.text }}
        </div>
      </VListItem>
    </VList>
  </VCard>
  <ConfirmationDialog
    confirmation-msg="Вы уверены что хотите удалить данный шаблон"
    :is-dialog-visible="isConfirmationDialogVisible"
    persistent-prop
    @cancel="isConfirmationDialogVisible = false"
    @confirm="deleteConfirm"
  />
</template>

<style scoped>
.fixed-size-textarea {
  resize: none; /* Запрещает изменение размера */
  overflow: hidden; /* Скрывает скроллбары */
}
</style>
