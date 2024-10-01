<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import { getUserData } from '@/app/router/utils'
import DropZone from '@/views/components/file/DropZone.vue'

const emit = defineEmits<Emit>()
const props = defineProps<Props>()

const {
  sendGet,
  sendPostFormData,
} = senderRequest()

const isPreloader = ref(false)
const isDialogVisible = true

interface Emit {
  (e: 'close'): void
}

const close = () => {
  emit('close')
}

interface Props { shopId: number }

const file = ref<any | null>()

const lastImport = ref(null)
const isPreloaderLastImport = ref(false)

const fetchLast = async () => {
  isPreloaderLastImport.value = true

  const shopId = Number(props.shopId)
  const { requestStatus, data } = <RequestResult> await sendGet('shop/product/get-last-price-list', { shopId })

  if (requestStatus) lastImport.value = data

  isPreloaderLastImport.value = false

}

fetchLast()

const initImport = async () => {
  isPreloader.value = true

  const shopId = Number(props.shopId)
  const { requestStatus } = <RequestResult> await sendPostFormData(`/shop/product/upload-price-list?shopId=${shopId}`, {
    file: file.value,
  })

  if (requestStatus) {
    file.value = null
    await fetchLast()
  }
  isPreloader.value = false
}

const userData = getUserData()

const fileDropped = (dropFile: File) => {
  file.value = dropFile
}
</script>

<template>
  <div>
    <VDialog
      v-model="isDialogVisible"
      scrollable
      persistent
      max-width="800"
    >
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>{{ $t('pages.product.price-list') }}</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText
          style="max-height: 350px;"
        >
          <DropZone
            :is-preloader="isPreloader"
            accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            @file-dropped="fileDropped"
          />
          <VBtn
            v-if="file && !isPreloader"
            color="warning"
            variant="tonal"
            class="mt-4"
            @click="initImport"
          >
            {{ $t('pages.common.send') }}
          </VBtn>
        </VCardText>
        <VDivider />
        <VCardText>
          <div class="font-weight-bold mb-2">
            {{ $t('pages.product.last-price-list') }}
          </div>
          <div v-if="!isPreloaderLastImport">
            <div
              v-if="lastImport"
            >
              <div>

                <div class="d-flex gap-1 mt-4 mb-1">
                  <a :href="`https://kaspi.kz/mc/#/history/detail/${lastImport.id}`">
                    <span> № {{ lastImport.id }}</span>
                  </a>
                </div>


                <div
                  class="d-flex gap-1 mb-1"
                >
                  <span class="d-flex gap-1 text-secondary"> Файл: </span>
                  <span>{{ lastImport.originalFileName }}</span>
                </div>
                <div class="d-flex gap-1 mb-1 text-secondary">
                  <span>Статус:</span>
                  <span v-if="lastImport.status == 'FLUSHED'" class="text-success">{{ $t('pages.words.success') }}</span>
                  <span v-else-if="lastImport.status == 'ABORTED'" class="text-error"> {{ $t('errors.unknown-error') }} </span>
                  <span v-else class="text-success">{{ $t('pages.common.processing') }}</span>
                </div>


                <div class="d-flex gap-1 mb-1 text-secondary">
                  <span>{{ $t('pages.product.price-list-processed-count') }}:</span> <span class="text-success">{{ lastImport.processedOffersCount }}</span>
                </div>
                <div class="d-flex gap-1 mb-1 text-secondary">
                  <span>{{ $t('pages.product.price-list-not-changed-count') }}:</span> <span class="text-info">{{ lastImport.notChangedOffersCount }}</span>
                </div>
                <div class="d-flex gap-1 mb-1 text-secondary">
                  <span>{{ $t('pages.product.price-list-restricted-count') }}:</span> <span class="text-warning">{{ lastImport.restrictedOffersCount }}</span>
                </div>
                <div class="d-flex gap-1 mb-1 text-secondary">
                  <span>{{ $t('pages.product.price-list-pontentially-wrong-price-count') }}:</span> <span class="text-error">{{ lastImport.potentiallyWrongPrice }}</span>
                </div>
              </div>
              <div class="d-flex gap-1 mb-1">
                <span class="text-secondary">{{ $t('pages.words.createdDate') }}:</span> <DateFormat :date="lastImport.createdDate" />
              </div>
              <div v-if="lastImport.endDate" class="d-flex gap-1 mb-1">
                <span class="text-secondary">{{ $t('pages.words.processedDate') }}:</span>
                <DateFormat v-if="lastImport.endDate" :date="lastImport.endDate" />
                <span v-else>{{ $t('pages.common.processing') }}...</span>
              </div>

              <div v-if="lastImport.errorMessage" class="d-flex gap-1 mb-1 text-error">
                <span>{{ lastImport.errorMessage }}</span>
              </div>
            </div>
            <div
              v-else
              class="text-secondary"
            >
              {{ $t('pages.product.no-price-list') }}:
            </div>
          </div>
          <div
            v-else
            class="pa-4"
          >
            <PreloaderCircular />
          </div>
        </VCardText>
        <VDivider />

        <VCardText
          class="d-flex justify-end align-center flex-wrap gap-3 pt-5"
        >
          <VBtn
            color="secondary"
            variant="tonal"
            @click="close"
          >
            {{ $t('pages.words.close') }}
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
