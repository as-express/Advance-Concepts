<template>
  <VContainer fluid>
    <VRow justify="center">
      <VCol cols="12" sm="12" md="10" lg="8">
        <VCard>
          <VCardTitle class="text-h5 pa-8">Загрузка прайс-листа</VCardTitle>
          <div class="pl-8">
            <VBtnToggle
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
                  <VFileInput
                    v-model="selectedFile"
                    accept=".xlsx, .xls, .xml"
                    label="Перенесите файлы или нажмите, чтобы загрузить"
                    prepend-icon="mdi-upload"
                    outlined
                    :show-size="1024"
                    density="comfortable"
                    @click:clear="selectedFile = null"
                  ></VFileInput>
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
                      v-model:value="externalXmlLinkEnabled"
                      api="shop/update-option"
                      field="isUseMarginDelivery"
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

                  <VBtn
                    color="primary"
                    block
                    class="mt-4"
                    @click="saveAutoUploadSettings"
                  >
                    Сохранить
                  </VBtn>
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

<script setup lang="ts">
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import ShopExternalXmlIntegration from '@/views/trade/product/components/ShopExternalXmlIntegration.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'

import { Ref, ref } from 'vue'
const lastImport = ref(null)
const { sendGet, sendPost, sendPostFormData } = senderRequest()
const rows: Ref<any[]> = ref([])
const selectedFile = ref(null)
const externalXmlLinkEnabled = computed({
  get: () => selectedShop.value?.externalXmlLink !== '',
  set: (val: boolean) => {
    if (selectedShop.value) {
      selectedShop.value.externalXmlLink = val ? val : ''
    }
  },
})
const selectedShopId = ref<number | null>(null)
const selectedShop = ref()

const selectShop = (shopId: number) => {
  selectedShopId.value = shopId
  selectedShop.value = rows.value.find((item) => item.id == shopId)
  console.log('Выбран магазин:', selectedShop.value)
}

const fetchRows = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list', { shopType: 'kaspi' })
  )

  if (requestStatus) {
    const { list } = data
    if (list) rows.value = list
  }
}

fetchRows()

const tab = ref('manual')
const autoUploadEnabled = ref(
  selectedShop?.value?.externalXmlLink != '' || false,
) // Состояние для переключателя "Автоматическая загрузка"
const priceListLink = ref('') // Состояние для поля ввода ссылки

const uploadManualFile = async () => {
  if (selectedFile.value) {
    console.log(
      'Кнопка "Загрузить" для ручной загрузки нажата. Файл:',
      selectedFile.value,
    )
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

const fetchLast = async () => {

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/product/get-last', {})
  )

  if (requestStatus) lastImport.value = data.data

}
fetchLast();

const saveAutoUploadSettings = () => {
  // Логика для сохранения настроек автоматической загрузки
  console.log('Кнопка "Сохранить" для автоматической загрузки нажата')
  console.log('Автоматическая загрузка включена:', autoUploadEnabled.value)
  console.log('Ссылка на прайс-лист:', priceListLink.value)
}
</script>

<style scoped>
.v-card-text {
  /* Базовый padding для содержимого карточки */
  padding: 16px;
}
</style>

<route lang="yaml">
meta:
  action: ImportXml
  subject: KaspiShop
</route>
