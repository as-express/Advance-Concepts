<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import { CDN_URL } from '@/plugins/consts'
import { useSocketIO } from '@/plugins/socket.io'
import { getUserData } from '@/router/utils'

interface Props {
  shopId: number
}
const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const { socket } = useSocketIO()

const {
  sendGet,
  sendPost,
} = senderRequest()

const isPreloader = ref(false)
const isDialogVisible = true

interface Emit {
  (e: 'close'): void
}

const close = () => {
  emit('close')
}

const shopList = ref([])
const shopId = ref(null)

const fetchShops = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop/get-list-compact', {
    shopTypeId: 'kaspi',
  })

  if (requestStatus)
    shopList.value = data.list

  isPreloader.value = false
}

fetchShops()

const lastExport = ref(null)
const isPreloaderLastExport = ref(false)

const fetchLast = async () => {
  isPreloaderLastExport.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop-product-export/get-last', {
    shopTypeId: 'kaspi',
  })

  if (requestStatus)
    lastExport.value = data.entity

  isPreloaderLastExport.value = false
}

fetchLast()

const initExport = async () => {
  const { requestStatus, data } = <RequestResult> await sendPost('shop-product/export', {
    shopId: props.shopId,
  })

  if (requestStatus) {
    shopId.value = null
    await fetchLast()
  }
}

const userData = getUserData()

socket.on(`SHOP_PRODUCT_EXPORT_EVENT_${userData.partnerId}`, () => {
  fetchLast()
})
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
          <VCardTitle>Экспорт товаров</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText
          style="max-height: 350px;"
        >
          <VRow>
            <VCol
              cols="12"
              md="12"
            >
              <VBtn
                color="info"
                variant="tonal"
                @click="initExport"
              >
                Новый экспорт
              </VBtn>
            </VCol>
          </VRow>
        </VCardText>
        <VDivider />
        <VCardText>
          <div class="font-weight-bold mb-2">
            Последний экспорт
          </div>
          <div v-if="!isPreloaderLastExport">
            <div
              v-if="lastExport"
            >
              <div class="d-flex gap-1 mb-1">
                <span class="text-secondary">Магазин:</span> <span>{{ lastExport.shopName }}</span>
              </div>
              <div class="d-flex gap-1 mb-1">
                <span class="text-secondary">Дата:</span> <DateFormat :date="lastExport.created" />
              </div>
              <div>
                <a
                  v-if="lastExport.handleStatus"
                  :href="`${CDN_URL}${lastExport.filePath}`"
                  class="text-link"
                >Скачать файл</a>
                <VProgressLinear
                  v-else
                  indeterminate
                  color="primary"
                  class="mt-3"
                />
              </div>
            </div>
            <div
              v-else
              class="text-secondary"
            >
              Экспорт не производился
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
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
