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
interface ExportData { created: string; filePath: string }

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const { socket } = useSocketIO()
const { sendGet, sendPost } = senderRequest()


const rows = ref<Array<ExportData>>([])
const isPreloader = ref(false)
const canExport = ref(true)
const isDialogVisible = ref(true)
const productMarginOptions = ref([
  { isOnSale: false, title: 'Архивные' },
  { isOnSale: true, title: 'Активные' },
])
const selectedOptions = ref(productMarginOptions.value.length > 0 ? [productMarginOptions.value[0].isOnSale] : []);

const close = () => emit('close')

const calculateCanExport = (lastExport) => {
  const timeDiff = new Date() - new Date(lastExport.created);
  if (timeDiff < (2 * 60 * 1000)) canExport.value = true
}

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>await sendGet('/shop/product/get-last-margin-exports', { shopId: props.shopId })

  if (requestStatus) {
    isPreloader.value = false

    const sortedData = data.data.sort((a, b) => new Date(b.created) - new Date(a.created));
    const lastExport = sortedData[0]
    calculateCanExport(lastExport)

    rows.value = data.data
  }
}

const initExport = async () => {
  canExport.value = false;
  const body = { shopId: props.shopId, isOnSale: selectedOptions.value }
  const { requestStatus } = <RequestResult>await sendPost('/shop/product/export-margin', body)

  if (requestStatus) isPreloader.value = true
  else canExport.value = true;
}
fetchList()

socket.on(`SHOP_PRODUCT_MARGIN_EXPORT_EVENT_${props.shopId}`, (data) => {
    fetchList();
});
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>{{ $t('pages.product.product-margin-exports') }}</VCardTitle>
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
                  <a :href="`${CDN_URL}${expData.filePath}`" target="_blank">
                    {{ expData.filePath }}
                  </a>
                </th>
                <th>
                  <DateFormat :date="expData.created" />
                </th>
              </tr>
            </tbody>
          </VTable>
        </div>
        <VSelect 
          class="mx-8 mt-4"
          v-model="selectedOptions"
          item-title="title"
          item-value="isOnSale"
          :label="$t('pages.words.product-type')"
          :items="productMarginOptions" 
        />
        <div class="w-100" style="height: 48px;">
          <PreloaderCircular v-if="isPreloader" class="pa-4" />
        </div>
        <VBtn 
          v-if="!isPreloader"
          :disabled="!canExport"
          color="warning"
          variant="tonal"
          class="mt-4"
          @click="initExport">
          {{ $t('pages.words.export-margin') }}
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