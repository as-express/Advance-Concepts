<script setup lang="ts">
import { ref } from 'vue'
import TemplateList from './templates-list.vue'
import TemplateCreate from './create-form.vue'
import TemplateUpdate from './update-form.vue'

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
}>()

const emit = defineEmits<Emit>()

const isOpen = ref(true)
const mode = ref<'list' | 'create' | 'edit'>('list')

const currentTemplate = ref<ITemplate | null>(null)

const selectedType = ref<
  'COMPLETED' | 'CANCELLED' | 'APPROVED_BY_BANK' | 'POSTOMAT'
>('COMPLETED')

const openCreate = () => {
  mode.value = 'create'
}

const openUpdate = (template: ITemplate) => {
  currentTemplate.value = template
  mode.value = 'edit'
}

const backToList = () => {
  mode.value = 'list'
}

const close = () => {
  emit('close')
}
</script>

<template>
  <VDialog v-model="isOpen" persistent width="600">
    <DialogCloseBtn @click="close" />

    <TemplateList
      v-if="mode === 'list'"
      :shop="props.shop"
      :selected-type="selectedType"
      @open-create="openCreate"
      @open-update="openUpdate"
    />

    <TemplateCreate
      v-if="mode === 'create'"
      :shop="props.shop"
      :selected-type="selectedType"
      @close="backToList"
    />

    <TemplateUpdate
      v-if="mode === 'edit' && currentTemplate"
      :shop="props.shop"
      :template="currentTemplate"
      @close="backToList"
    />
  </VDialog>
</template>
