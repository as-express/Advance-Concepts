<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

import senderRequest from '@/shared/request'
import { CDN_URL } from '@/shared/consts'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import { useSocketIO } from '@/shared/socket.io'

interface Props { shopId: number }
interface Emit { (e: 'close'): void }
interface ExportData { created: string; filePath: string}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const { socket } = useSocketIO()
const { sendGet, sendPost } = senderRequest()

const rows = ref<Array<ExportData>>([])
const isPreloader = ref(false)
const canExport = ref(true)
const isDialogVisible = ref(true)

const close = () => emit('close')

const calculateCanExport = (lastExport) => {
  const timeDiff = new Date() - new Date(lastExport.created);
  if (timeDiff < (5 * 60 * 1000)) canExport.value = false
}

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('/shop/product/get-last-exports', { shopId: props.shopId })

  if (requestStatus) {
    isPreloader.value = false

    const sortedData = data.data.sort((a, b) => new Date(b.created) - new Date(a.created));
    const lastExport = sortedData[0]
    calculateCanExport(lastExport)

    rows.value = data.data
  }
}

const initExport = async () => {
  const { requestStatus } = <RequestResult> await sendPost('/shop/product/export', { shopId: props.shopId })

  if (requestStatus) isPreloader.value = true
}

fetchList()

socket.on(`SHOP_PRODUCT_EXPORT_EVENT_${props.shopId}`, () => fetchList())
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>{{ $t('pages.product.product-exports') }}</VCardTitle>
        </VCardItem>
        <div class="px-6">
          <VTable class="table-compact table-border border-0">
            <thead>
              <tr>
                <th class="font-weight-bold text-subtitle-2">Файл</th>
                <th class="font-weight-bold text-subtitle-2">дата</th>
              </tr>
            </thead>
            <tbody class="compact-row">
              <tr v-for="expData in rows" :key="expData.filePath">
                <th>
                  <a 
                  :href="`${CDN_URL}${expData.filePath}`"
                  target="_blank">
                  {{ expData.filePath }}
                </a>
                </th>
                <th>
                  <DateFormat :date="expData.created" />
                </th>
              </tr>
            </tbody>
          </VTable>
          <div class="w-100" style="height: 48px;">
            <PreloaderCircular v-if="isPreloader" class="pa-4"/>
          </div>
        </div>

        <VBtn
          v-if="!isPreloader"
          :disabled="!canExport"
          color="warning"
          variant="tonal"
          class="mt-4"
          @click="initExport"
        >
        {{ $t('pages.words.export') }}
          
        </VBtn>
        <VCardText class="d-flex justify-end align-center flex-wrap gap-3 pt-5">
          <VBtn color="secondary" variant="tonal" @click="close">
            {{ $t('pages.words.close') }}
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>