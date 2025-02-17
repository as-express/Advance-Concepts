<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import { CDN_URL } from '@/shared/consts'
import { useSocketIO } from '@/shared/socket.io'
import { getUserData } from '@/app/router/utils'
import DropZone from '@/views/components/file/DropZone.vue'

const emit = defineEmits<Emit>()

const { socket } = useSocketIO()

interface Props {
  shopId: number
}

const props = defineProps<Props>()
const { sendGet, sendPostFormData } = senderRequest()

const isPreloader = ref(false)
const isDialogVisible = true
const isPreloaderUnloading = ref(false)

interface Emit {
  (e: 'close'): void
}

const close = () => {
  emit('close')
}

const file = ref<any | null>()

const lastImport = ref(null)
const isPreloaderLastImport = ref(false)

const fetchLast = async (isSocket = false) => {
  if (!isSocket) isPreloaderLastImport.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('/halyk/shop/product/get-last-unloading', {
      id: props.shopId,
    })
  )

  if (requestStatus) lastImport.value = data.data

  isPreloaderLastImport.value = false
}

fetchLast()

const initImport = async () => {
  isPreloader.value = true

  const { requestStatus } = <RequestResult>(
    await sendPostFormData('/halyk/shop/product/import-unloading', {
      file: file.value,
      id: props.shopId,
    })
  )

  if (requestStatus) {
    file.value = null
    await fetchLast()
  }
  isPreloader.value = false
}

const userData = getUserData()

socket.on(`HALYK_SHOP_PRODUCT_UNLOADING_EVENT_${userData.partnerId}`, () => {
  fetchLast(true)
})

const triggerUnloading = async () => {
  isPreloaderUnloading.value = true

  const { requestStatus } = <RequestResult>(
    await sendGet('/halyk/shop/trigger-unloading', {
      id: props.shopId,
    })
  )

  isPreloaderUnloading.value = false
}
// socket.on(`HALYK_SHOP_PRODUCT_IMPORT_EVENT_PROCESSING_${userData.partnerId}`, () => {
//   fetchLast()
// })

const fileDropped = (dropFile: File) => {
  file.value = dropFile
}

const resolveGlobalError = (error: string) => {
  if (error === 'ERR_SHOP_PRODUCT_IMPORT_INCORRECT_FILE')
    return $t('errors.incorrect-file')
  if (error === 'ERR_SHOP_PRODUCT_IMPORT_EMPTY_FILE')
    return $t('errors.empty-file')

  return $t('unknown-error')
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>{{
            $t('pages.product.import-products-unloading')
          }}</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText>
          После нажатия на кнопку «Получить выгрузку» HalykMarket отправит на
          вашу почту файл с товарами вашего магазина. Загрузите его в форму
          ниже, чтобы актуализировать города, точки продаж, остатки и цены.
        </VCardText>
        <VCardText
          class="d-flex justify-start align-center flex-wrap gap-3 pt-5"
        >
          <VBtn
            color="success"
            :loading="isPreloaderUnloading ? 'success' : null"
            load
            variant="tonal"
            @click="triggerUnloading"
          >
            Получить выгрузку
          </VBtn>
        </VCardText>
        <VDivider />
        <VCardText style="max-height: 350px">
          <DropZone
            :is-preloader="isPreloader"
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            @file-dropped="fileDropped"
          />
          <VBtn
            v-if="file && !isPreloader"
            color="warning"
            variant="tonal"
            class="mt-4"
            @click="initImport"
          >
            {{ $t('pages.words.import') }}
          </VBtn>
        </VCardText>
        <VDivider />
        <VCardText>
          <div class="font-weight-bold mb-2">
            {{ $t('pages.product.last-import') }}
          </div>
          <div v-if="!isPreloaderLastImport">
            <div v-if="lastImport">
              <div v-if="!lastImport.globalError">
                <div v-if="lastImport.shopName" class="d-flex gap-1 mb-1">
                  <span>{{ lastImport.shopName }}</span>
                </div>
                <div class="d-flex gap-1 mb-1 text-secondary">
                  <span>{{ $t('pages.words.total') }}:</span>
                  <span>{{ lastImport.totalCount }}</span>
                </div>
                <div class="d-flex gap-1 mb-1 text-success">
                  <span>{{ $t('pages.words.success') }} обновлено:</span>
                  {{ lastImport.successCount }}
                </div>
                <div
                  v-if="lastImport.errorCount > 0"
                  class="d-flex gap-1 mb-1 text-error"
                >
                  <span>Ошибки:</span> {{ lastImport.errorCount }}
                </div>
              </div>
              <div v-else class="mb-1 text-error">
                {{ resolveGlobalError(lastImport.globalError) }}
              </div>
              <div class="d-flex gap-1 mb-1">
                <span class="text-secondary">Дата:</span>
                <DateFormat :date="lastImport.created" />
              </div>
              <div>
                <a
                  v-if="lastImport.handleStatus"
                  :href="`${CDN_URL}${lastImport.filePath}`"
                  class="text-link"
                  >{{ $t('pages.words.download-file') }}:</a
                >
                <VProgressLinear
                  v-else
                  indeterminate
                  color="primary"
                  class="mt-3"
                />
              </div>
            </div>
            <div v-else class="text-secondary">
              {{ $t('pages.product.no-imports') }}:
            </div>
          </div>
          <div v-else class="pa-4">
            <PreloaderCircular />
          </div>
        </VCardText>
        <VDivider />

        <VCardText class="d-flex justify-end align-center flex-wrap gap-3 pt-5">
          <VBtn color="secondary" variant="tonal" @click="close">
            {{ $t('pages.words.close') }}
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
