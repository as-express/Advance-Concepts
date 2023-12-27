<script lang="ts" setup>
import { onMounted, onUnmounted } from 'vue'
import formatUtils from '@/plugins/format.utils'

interface Props {
  accept: string
  isPreloader: boolean
}

const params = defineProps<Props>()

const emit = defineEmits(['fileDropped'])
const { formatFileSize } = formatUtils()

const file = ref()
const fileInput = ref()
function onDrop(e: any) {
  const { files } = e.dataTransfer
  if (!files || !files.length)
    return

  file.value = files[0]

  emit('fileDropped', file.value)
}

function preventDefaults(e: Event) {
  e.preventDefault()
}

const events = ['dragenter', 'dragover', 'dragleave', 'drop']

onMounted(() => {
  events.forEach(eventName => {
    document.body.addEventListener(eventName, preventDefaults)
  })
})

onUnmounted(() => {
  events.forEach(eventName => {
    document.body.removeEventListener(eventName, preventDefaults)
  })
})

const selectFile = (e: Event) => {
  const { files } = e.target as HTMLInputElement
  if (!files || !files.length)
    return

  file.value = files[0]
  emit('fileDropped', file.value)
}

const resolverDropZone = () => {
  if (params.isPreloader)
    return { icon: 'tabler-cloud-up', color: 'warning' }

  if (file.value)
    return { icon: 'tabler-cloud-check', color: 'success' }

  return { icon: 'tabler-cloud-plus', color: 'secondary' }
}
</script>

<template>
  <VHover
    v-slot="{ isHovering, props }"
    :class="{ 'on-hover': isHovering }"
  >
    <div
      :class="{ 'border-primary': isHovering }"

      v-bind="props"
      class="border d-flex justify-center pa-10 cursor-pointer"
      @drop.prevent="onDrop"
      @click="fileInput.click()"
    >
      <div class="d-flex flex-column align-center">
        <VIcon
          size="62"
          class="mb-3"
          :icon="resolverDropZone().icon"
          :color="resolverDropZone().color"
        />
        <div
          v-if="!file"
          class="text-center"
        >
          <div class="text-subtitle-2">
            Перетащите файл или кликните здесь
          </div>
          <span class="text-caption">Разрешенные форматы: xlsx, xls, csv</span>
        </div>
        <div
          v-else
          class="d-flex flex-column align-center"
        >
          <span class="mr-1 text-subtitle-2">{{ file.name }}</span>
          <span class="mr-1 mt-1 text-caption">Размер: {{ formatFileSize(file.size) }}</span>
          <span
            v-if="params.isPreloader"
            class="mr-1 mt-1 text-caption"
          >Идет загрузка файла...</span>
        </div>
      </div>
      <VFileInput
        ref="fileInput"
        label="Выберите файл"
        class="d-none"
        :accept="params.accept"
        @change="selectFile"
      />
    </div>
    <div v-if="params.isPreloader">
      <VProgressLinear
        indeterminate
        color="primary"
        size="x-small"
        width="1"
      />
    </div>
  </VHover>
</template>
