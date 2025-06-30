<script setup lang="ts">
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ShopExternalXmlIntegration from '@/views/trade/product/components/ShopExternalXmlIntegration.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import { Ref, ref } from 'vue'
import DropZone from '@/views/components/file/DropZone.vue'

const lastImport = ref(null)
const { sendGet, sendPost, sendPostFormData } = senderRequest()
const rows: Ref<any[]> = ref([])
const selectedFile = ref<null | File>(null)
const isExternalXmlSyncOn = ref(false)
const selectedShopId = ref<number | null>(null)
const selectedShop = ref()
const priceListLink = ref('')
const isSavePreloader = ref(false)

const selectShop = (shopId: number) => {
  selectedShopId.value = shopId
  selectedShop.value = rows.value.find((item) => item.id == shopId)
  if (selectedShop.value) {
    priceListLink.value = selectedShop.value.externalXmlLink || ''
    isExternalXmlSyncOn.value = selectedShop.value.isExternalXmlSyncOn
  } else {
    priceListLink.value = ''
    isExternalXmlSyncOn.value = false
  }
}

const fetchRows = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list', { shopType: 'kaspi' })
  )

  if (requestStatus) {
    const { list } = data
    if (list) {
      rows.value = list
      if (list.length > 0) selectShop(list[0].id)
    }
  }
}

fetchRows()

const tab = ref('manual')

const uploadManualFile = async () => {
  if (selectedFile.value) {
    const { requestStatus } = <RequestResult>(
      await sendPostFormData('/shop/import-external-xml', {
        file: selectedFile.value,
        id: selectedShopId.value,
      })
    )

    if (requestStatus) {
      selectedFile.value = null
      await fetchLast()
    }
  } else {
    console.log('Файл не выбран.')
  }
}

const fileDropped = (dropFile: File) => {
  selectedFile.value = dropFile
}

const fetchLast = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/product/get-last', {})
  )

  if (requestStatus) lastImport.value = data.data
}
fetchLast()

const saveLink = async () => {
  isSavePreloader.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/update-option', {
      id: selectedShopId.value,
      externalXmlLink: priceListLink.value,
    })
  )
  isSavePreloader.value = false
}
</script>

<template>
  <VContainer fluid>
    <VRow justify="center">
      <VCol cols="12" sm="12" md="10" lg="8">
        <VCard>
          <VCardTitle class="text-h5 pa-8">Загрузка прайс-листа</VCardTitle>
          <div class="pl-8">
            <VBtnToggle
              v-model="selectedShopId"
              mandatory
              divided
              class="h-max overflow-x-scroll md:overflow-x-hidden"
              color="primary"
              variant="outlined"
            >
              <VBtn
                v-for="(shop, key) in rows"
                :key="key"
                size="small"
                :value="shop.id"
                style="height: 30px"
                @click="selectShop(shop.id)"
              >
                {{ shop.name }}
              </VBtn>
            </VBtnToggle>
          </div>
          <VCardText class="pl-8" v-if="selectedShopId === null">
            <p class="text-subtitle-1">
              Пожалуйста, выберите магазин для продолжения.
            </p>
          </VCardText>
          <VCardText class="pa-4" v-else>
            <VTabs v-model="tab" align-tabs="start">
              <VTab value="manual">Загрузить файл вручную</VTab>
              <VTab value="auto">Автоматическая загрузка</VTab>
              <VTab value="history">История загрузок</VTab>
            </VTabs>
            <VDivider></VDivider>
            <VWindow v-model="tab" class="px-2">
              <VWindowItem value="manual">
                <div class="mt-4">
                  <p class="mb-4">
                    <strong>Допустимый формат файла: [EXCEL, XML]</strong>
                  </p>
                  <DropZone
                    :is-preloader="false"
                    accept=".xml, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                    @file-dropped="fileDropped"
                  />
                  <VBtn
                    color="primary"
                    block
                    class="mt-4"
                    @click="uploadManualFile"
                    :disabled="!selectedFile"
                  >
                    Загрузить
                  </VBtn>
                </div>
              </VWindowItem>

              <VWindowItem value="auto">
                <div class="mt-4">
                  <div class="d-flex text-title-2">
                    <span class="font-weight-regular mr-4">
                      Автоматическая загрузка прайс-листа
                    </span>
                    <SwitchEditable
                      v-model:value="isExternalXmlSyncOn"
                      api="shop/update-option"
                      field="isExternalXmlSyncOn"
                      :payload="{ id: selectedShop.id }"
                      type="switch"
                    />
                  </div>

                  <p class="mt-4">Укажите ссылку на Ваш прайс-лист</p>
                  <p class="mb-4">
                    <strong>Допустимый формат файла: [XML]</strong>
                  </p>
                  <VTextField
                    v-model="priceListLink"
                    label="Ссылка на прайс-лист"
                    outlined
                    class="mt-2"
                    density="comfortable"
                  ></VTextField>

                  <SubmitBtn
                    color="primary"
                    block
                    class="mt-4"
                    @click="saveLink"
                    :preloader="isSavePreloader"
                    btn-text="Сохранить"
                  />
                </div>
              </VWindowItem>

              <VWindowItem value="history">
                <div class="mt-4">
                  <ShopExternalXmlIntegration :shopId="selectedShopId">
                  </ShopExternalXmlIntegration>
                </div>
              </VWindowItem>
            </VWindow>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </VContainer>
</template>

<style scoped>
.v-card-text {
  padding: 16px;
}
</style>

<route lang="yaml">
meta:
  action: ImportXml
  subject: KaspiShop
</route>
