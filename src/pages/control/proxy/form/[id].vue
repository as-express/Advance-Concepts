<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import { PROXY_TARGETS, PROXY_TYPES } from '@/views/control/proxy/consts'
import SearchListOrWriteValue from '@/views/components/editable/SearchListOrWriteValue.vue'

const {
  sendGet,
  sendPost,
} = senderRequest()

const formData = ref({
  id: null,
  type: 'PREMIUM',
  countryId: null,
  sourceId: null,
  target: 'BOT',
  ip: '',
  port: null,
  login: '',
  password: '',
  status: true,
})

const currentRouter = useRouter()
const currentRoute = useRoute()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(true)
const isSendForm = ref(false)
const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }

  const { requestStatus, data } = <RequestResult> await sendGet('proxy/get-by-id', { id: currentRoute.params.id })

  if (requestStatus) {
    const { entity } = data

    if (entity)
      formData.value = entity
    else
      entityNotFound.value = true
  }
  isPreloader.value = false
}

fetch()

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('proxy/form', formData.value)
  if (requestStatus)
    await currentRouter.push('/control/proxy/')

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const getTitle = () => {
  return currentRoute.params.id === 'new' ? 'Добавить прокси' : 'Редактировать прокси'
}
</script>

<template>
  <VRow>
    <VCol
      v-if="!entityNotFound"
      cols="12"
      md="6"
      offset="md-3"
    >
      <VCard
        v-if="!isPreloader"
        :title="$t(getTitle())"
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
                <div>
                  Тип
                </div>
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
                  api="proxy-source/get-list"
                  api-create="proxy-source/form"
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
                  api="proxy-country/get-list"
                  api-create="proxy-country/form"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.ip"
                  label="IP"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model.number="formData.port"
                  label="Порт"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.login"
                  label="Логин"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.password"
                  label="Пароль"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VSwitch
                  v-model="formData.status"
                  :label="formData.status ? 'Активен' : 'Неактивен'"
                  inset
                />
              </VCol>
              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn />
                <SubmitBtn :preloader="isSendForm" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
      <div
        v-else
        class="text-center pa-10"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
      </div>
    </VCol>
    <VCol
      v-else
      cols="12"
    >
      <EntityNotFound />
    </VCol>
  </VRow>
</template>

<style lang="scss">
.custom-radio-options {
  .v-selection-control-group {
    inline-size: 100%;
  }
}

.custom-option {
  padding: 0.8rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>

<route lang="yaml">
meta:
  action: ProxyForm
  subject: Proxy
  navActiveLink: control-proxy
</route>
