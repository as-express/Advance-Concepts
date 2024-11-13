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
const { sendGet, sendPost } = senderRequest()

const rows = ref<Array<ExportData>>([])
const isPreloader = ref(false)
const canExport = ref(true)
const brandList = ref([])
const brandIds = ref([])
const isDialogVisible = ref(true)

const close = () => emit('close')

const calculateCanExport = (lastExport) => {
  const timeDiff = new Date() - new Date(lastExport.createdDate)
  if (timeDiff < 2 * 60 * 1000) canExport.value = false
}

const fetchBrands = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('/halyk/shop/product/export-brands', {
      shopId: +props.shopId,
    })
  )

  if (requestStatus) brandList.value = data
}

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('/halyk/shop/product/get-last-exports', {
      shopId: props.shopId,
      pagination: { perPage: 10, currentPage: 0 },
    })
  )

  if (requestStatus) {
    isPreloader.value = false

    const sortedData = data.data.sort(
      (a, b) => new Date(b.createdDate) - new Date(a.createdDate),
    )
    const lastExport = sortedData[0]
    calculateCanExport(lastExport)

    rows.value = data.data
  }
}

const initExport = async () => {
  canExport.value = false
  const body = { shopId: props.shopId, brandIds: brandIds.value }
  const { requestStatus } = <RequestResult>(
    await sendPost('/halyk/shop/product/export', body)
  )

  if (requestStatus) isPreloader.value = true
  else canExport.value = true
}

fetchList()
fetchBrands()

socket.on(`HALYK_SHOP_PRODUCT_EXPORT_EVENT_${props.shopId}`, () => fetchList())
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
                  <a :href="`${CDN_URL}${expData.filePath}`" target="_blank">
                    {{ expData.filePath }}
                  </a>
                </th>
                <th>
                  <DateFormat :date="expData.createdDate" />
                </th>
              </tr>
            </tbody>
          </VTable>
        </div>
        <VSelect
          class="mx-8 mt-4"
          chips
          multiple
          clearable
          v-model="brandIds"
          item-title="brandName"
          item-value="id"
          label="Бренды"
          :items="brandList"
        />
        <div class="w-100" style="height: 48px">
          <PreloaderCircular v-if="isPreloader" class="pa-4" />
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
