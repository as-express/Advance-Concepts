<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

import senderRequest from '@/shared/request'
import { CDN_URL } from '@/shared/consts'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import { useSocketIO } from '@/shared/socket.io'

interface Props {
  shopId: number
}
interface Emit {
  (e: 'close'): void
}
interface ExportData {
  created: string
  filePath: string
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const { socket } = useSocketIO()
const { sendGet, sendPost, sendPostFormData } = senderRequest()

const rows = ref<Array<ExportData>>([])
const isPreloader = ref(false)
const canExport = ref(true)
const sizeList = ref([
  { value: 4, title: '4x1' },
  { value: 9, title: '9x1' },
  { value: 16, title: '16x1' },
])
const selectedSize = ref(sizeList.value[0].value)
const isDialogVisible = ref(true)
const selectedFiles = ref<File[]>([])

type OperationMode = 'upload' | 'generate'
const operationMode = ref<OperationMode>('upload')

const close = () => emit('close')

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) {
    selectedFiles.value = Array.from(input.files).filter(
      (file) => file.type === 'application/pdf',
    )
  }
}

const uploadFiles = async () => {
  if (!selectedFiles.value.length) return

  const formData = new FormData()
  selectedFiles.value.forEach((file) => {
    formData.append('files', file)
  })

  formData.append('shopId', props.shopId.toString())
  formData.append('format', selectedSize.value.toString())

  isPreloader.value = true
  const { requestStatus } = <RequestResult>(
    await sendPostFormData('/order/merge-waybills', formData)
  )
  isPreloader.value = false

  if (requestStatus) {
    selectedFiles.value = []
    await fetchList()
  }
}

const calculateCanExport = (lastExport?: ExportData) => {
  if (!lastExport) {
    canExport.value = true
    return
  }
  const timeDiff = new Date().getTime() - new Date(lastExport.created).getTime()
  if (timeDiff < 0 * 60 * 1000) {
    canExport.value = false
  } else {
    canExport.value = true
  }
}

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('/order/get-last-waybills', { shopId: props.shopId })
  )

  isPreloader.value = false
  if (requestStatus && data && data.data) {
    const sortedData = [...data.data].sort(
      (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime(),
    )
    rows.value = sortedData
    if (sortedData.length > 0) {
      calculateCanExport(sortedData[0])
    } else {
      calculateCanExport()
    }
  } else {
    rows.value = []
    calculateCanExport()
  }
}

const initExport = async () => {
  canExport.value = false
  isPreloader.value = true
  const body = {
    shopId: props.shopId,
    format: selectedSize.value,
  }
  const { requestStatus } = <RequestResult>(
    await sendPost('/order/create-and-merge-waybills', body)
  )

  if (requestStatus) {
    canExport.value = true
    isPreloader.value = false
  }
}

fetchList()

socket.on(`SHOP_WAYBILLS_${props.shopId}`, () => {
  console.log('Socket event received: SHOP_WAYBILLS')
  fetchList()
})
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable max-width="700px">
      <VCard class="pa-2">
        <VCardTitle class="d-flex justify-space-between align-center">
          <span class="text-h5">Работа с накладными</span>
        </VCardTitle>
        <DialogCloseBtn icon-size="24" @click="close" />

        <VCardText class="pt-4">
          <VRadioGroup v-model="operationMode" inline class="mb-4">
            <VRadio label="Склеить мои PDF" value="upload" />
            <VRadio label="Сформировать из Kaspi" value="generate" />
          </VRadioGroup>

          <div v-if="operationMode === 'upload'" key="upload-section">
            <VFileInput
              v-model="selectedFiles"
              multiple
              show-size
              accept="application/pdf"
              label="Выберите PDF-файлы"
              placeholder="Нажмите для выбора файлов"
              variant="outlined"
              density="comfortable"
              prepend-icon="mdi-file-pdf-box"
              class="mb-4"
              clearable
              @change="handleFileChange"
            />
          </div>

          <div v-if="operationMode === 'generate'" key="generate-section">
            <VAlert
              type="info"
              variant="tonal"
              class="mb-4"
              border="start"
              density="compact"
            >
              Вам не нужно беспокоиться о накладных! Система сама соберет
              накладные по тем заказам, что готовы к передаче в вашем
              Kaspi-кабинете, и склеит их в выбранном формате.
            </VAlert>
          </div>

          <VSelect
            v-model="selectedSize"
            label="Выберите формат для склейки"
            :items="sizeList"
            item-title="title"
            item-value="value"
            variant="outlined"
            density="comfortable"
            class="mb-6"
            prepend-inner-icon="mdi-dots-grid"
          />

          <div
            v-if="
              isPreloader &&
              (operationMode === 'generate' ||
                (operationMode === 'upload' && selectedFiles.length > 0))
            "
            class="d-flex justify-center my-4"
          >
            <PreloaderCircular />
          </div>

          <VDivider v-if="rows.length" class="my-4" />
          <h6
            v-if="rows.length"
            class="text-subtitle-1 font-weight-medium mb-3"
          >
            Ранее сформированные файлы:
          </h6>
          <VTable
            v-if="!isPreloader && rows.length"
            density="compact"
            class="table-border border-0 mb-3"
            fixed-header
            height="300px"
          >
            <thead>
              <tr>
                <th class="font-weight-bold text-subtitle-2">Файл</th>
                <th class="font-weight-bold text-subtitle-2 text-no-wrap">
                  Дата создания
                </th>
              </tr>
            </thead>
            <tbody class="compact-row">
              <tr v-for="expData in rows" :key="expData.filePath">
                <td>
                  <a
                    v-if="expData.filePath"
                    :href="`${CDN_URL}${expData.filePath}`"
                    target="_blank"
                    class="text-decoration-none"
                  >
                    <VIcon size="small" color="primary" class="mr-1"
                      >mdi-download-circle-outline</VIcon
                    >
                    {{
                      expData.filePath?.split('/').pop() ||
                      expData.filePath ||
                      'файл еще формируется'
                    }}
                  </a>
                </td>
                <td class="text-no-wrap">
                  <DateFormat
                    :date="expData.created"
                    format="DD.MM.YYYY HH:mm"
                  />
                </td>
              </tr>
            </tbody>
          </VTable>
          <VAlert
            v-if="!rows.length && !isPreloader"
            type="info"
            variant="text"
            density="compact"
          >
            Ранее сформированных файлов нет.
          </VAlert>
        </VCardText>

        <VCardActions class="d-flex justify-end align-center pa-4 gap-3">
          <VBtn color="secondary" variant="outlined" @click="close">
            {{ $t('pages.words.close') }}
          </VBtn>

          <VBtn
            v-if="operationMode === 'upload'"
            :disabled="!selectedFiles.length || isPreloader"
            color="primary"
            variant="elevated"
            @click="uploadFiles"
            prepend-icon="mdi-upload"
          >
            {{ $t('pages.words.order-waybill-combine') }}
          </VBtn>

          <VBtn
            v-if="operationMode === 'generate'"
            :disabled="!canExport || !selectedSize || isPreloader"
            color="warning"
            variant="elevated"
            @click="initExport"
            prepend-icon="mdi-cog-clockwise"
          >
            {{ $t('pages.words.create-order-waybill') }}
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.table-compact th,
.table-compact td {
  padding: 0.5rem 0.75rem; /* Adjust padding as needed */
}
.compact-row td {
  font-size: 0.875rem; /* Smaller font for table rows */
}
.gap-3 {
  gap: 0.75rem; /* For spacing between buttons if flex-wrap is not desired */
}
.text-no-wrap {
  white-space: nowrap;
}
/* If you want the VTable to have its own scrollbar within a fixed height */
.v-table--fixed-header > .v-table__wrapper > table > thead > tr > th {
  top: 0;
  z-index: 1;
  background: rgb(var(--v-theme-surface)); /* Ensure header has background */
}
</style>
