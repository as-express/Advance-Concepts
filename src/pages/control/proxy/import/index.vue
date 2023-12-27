<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import { PROXY_TARGETS, PROXY_TYPES } from '@/views/control/proxy/consts'
import SearchListOrWriteValue from '@/views/components/editable/SearchListOrWriteValue.vue'

const {
  sendPost,
} = senderRequest()

const formData = ref({
  importType: 'text',
  importFormat: 'ip:port:login:password',
  type: 'PREMIUM',
  countryId: null,
  sourceId: null,
  target: 'CABINET_KASPI',
  textList: ref(''),
})

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isSendForm = ref(false)

const isFinishImport = ref(false)
const addedCount = ref(0)
const skipCount = ref(0)

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus, data } = <RequestResult> await sendPost('control/mediator/import', formData.value)

  if (requestStatus) {
    console.log(data, 'DATA')
    // await currentRouter.push('/control/proxy/')
    const { added, skip } = data

    addedCount.value = added
    skipCount.value = skip
    isFinishImport.value = true
  }

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const importTypes = [
  {
    label: 'Текстовый',
    value: 'text',
    color: 'success',
  },

  // {
  //   label: 'Файл',
  //   value: 'file',
  //   color: 'info',
  // },
]

const importFormats = [
  {
    label: 'ip:port:login:password',
    value: 'ip:port:login:password',
  },
]
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="6"
      offset="md-3"
    >
      <VCard
        v-if="!isFinishImport"
        title="Импорт прокси"
      >
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol
                cols="12"
                md="12"
              >
                <span>Тип прокси</span>
                <VRadioGroup
                  v-model="formData.type"
                  inline
                >
                  <VRadio
                    v-for="radio in PROXY_TYPES"
                    :key="radio"
                    :label="radio.label"
                    :color="radio.color"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <div>
                  Цель
                </div>
                <VRadioGroup
                  v-model="formData.target"
                  inline
                >
                  <VRadio
                    v-for="radio in PROXY_TARGETS"
                    :key="radio"
                    :label="radio.label"
                    :color="radio.color"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <div class="mb-2">
                  Источник
                </div>
                <SearchListOrWriteValue
                  v-model:value="formData.sourceId"
                  label="name"
                  field-value="id"
                  init-search
                  api="control/mediator/source/get-list"
                  api-create="control/mediator/source/form"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <div class="mb-2">
                  Страна
                </div>
                <SearchListOrWriteValue
                  v-model:value="formData.countryId"
                  label="name"
                  field-value="id"
                  init-search
                  api="control/mediator/country/get-list"
                  api-create="control/mediator/country/form"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <span>Тип импорта</span>
                <VRadioGroup
                  v-model="formData.importType"
                  inline
                >
                  <VRadio
                    v-for="radio in importTypes"
                    :key="radio"
                    :label="radio.label"
                    :color="radio.color"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <span>Формат импорта</span>
                <VRadioGroup
                  v-model="formData.importFormat"
                  inline
                >
                  <VRadio
                    v-for="radio in importFormats"
                    :key="radio"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextarea
                  v-model="formData.textList"
                  label="Список прокси"
                  rows="10"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn :back-url="{ name: 'control-proxy' }" />
                <SubmitBtn :preloader="isSendForm" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
      <VCard
        v-else
        title="Импорт завершен"
      >
        <VCardText>
          <VRow>
            <VCol
              cols="12"
              md="12"
            >
              <VTable class="border border-t-0 border-b-0">
                <tbody>
                  <tr>
                    <td>Добавлено</td>
                    <td>{{ addedCount }} шт</td>
                  </tr>
                  <tr>
                    <td>Пропущено</td>
                    <td>{{ skipCount }} шт</td>
                  </tr>
                </tbody>
              </VTable>
            </VCol>
            <VCol
              cols="12"
              md="12"
            >
              <BackFormBtn :back-url="{ name: 'control-proxy' }" />
            </VCol>
          </VRow>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>

<route lang="yaml">
meta:
  action: ProxyForm
  subject: Proxy
  navActiveLink: control-proxy
</route>
