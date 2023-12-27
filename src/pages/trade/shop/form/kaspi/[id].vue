<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { emailValidator, lengthValidator, requiredValidator } from '@validators'
import FormAssistant from '@/views/help/assistant/FormAssistant.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import SearchListOrWriteValue from '@/views/components/editable/SearchListOrWriteValue.vue'
import { getUserData } from '@/router/utils'

const currentRouter = useRouter()
const currentRoute = useRoute()

const id = ref(null)
const authType = ref('email')
const email = ref('')
const phone = ref('')
const password = ref('')
const sms = ref(null)
const stage = ref(1)

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const {
  sendPost,
  sendGet,
} = senderRequest()

const entityNotFound = ref(false)
const userData = getUserData()

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('shop/get-by-id', { id: currentRoute.params.id })

  if (requestStatus) {
    const { entity } = data

    if (entity) {
      id.value = entity.id
      authType.value = entity.authType
      if (authType.value === 'email') {
        email.value = entity.login
        password.value = entity.password
      }
      else {
        phone.value = entity.login
      }
    }
    else { entityNotFound.value = true }
  }
  isPreloader.value = false
}

fetch()

const sendForm = async () => {
  isPreloader.value = true

  const formData = {
    id: id.value,
    typeId: 'kaspi',
    authType: authType.value,
    login: authType.value === 'email' ? email.value : phone.value,
    password: authType.value === 'email' ? password.value : sms.value,
  }

  const { requestStatus } = <RequestResult> await sendPost('shop/form', formData)

  if (requestStatus) {
    if (authType.value === 'email')
      return currentRouter.push('/trade/shop/kaspi/')

    if (stage.value === 1)
      stage.value = 2

    else return currentRouter.push('/trade/shop/kaspi/')
  }

  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const getTitle = () => {
  if (id.value)
    return 'Редактировать KASPI магазин'

  return 'Добавить KASPI магазин'
}
</script>

<template>
  <VRow v-if="!entityNotFound">
    <VCol
      cols="12"
      md="6"
      offset="md-3"
    >
      <VCard :title="getTitle()">
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol cols="12">
                <VAlert class="text-warning text-sm mb-4 mt-n1">
                  Для работы системы необходим доступ к Вашему кабинету KASPI.<br>
                  Вы можете быть спокойны. Данные шифруются и не разглашаются.<br>
                  Если сомниваетесь, можем подписать договор и NDA.
                </VAlert>
                <VRadioGroup
                  v-model="authType"
                  class="custom-radio-options"
                >
                  <VRow>
                    <VCol
                      cols="12"
                      md="6"
                    >
                      <div
                        class="custom-option d-flex flex-column align-center rounded cursor-pointer"
                        :class="authType === 'email' ? 'active' : ''"
                        @click="authType = 'email'"
                      >
                        <div class="text-center">
                          <h3>По эл. почте</h3>
                          <span class="text-sm">Логин от KASPI кабинета</span>
                        </div>
                        <VRadio
                          inline
                          value="email"
                          class="mt-1"
                        />
                      </div>
                    </VCol>
                    <VCol
                      cols="12"
                      md="6"
                    >
                      <div
                        class="custom-option d-flex flex-column align-center rounded cursor-pointer"
                        :class="authType === 'phone' ? 'active' : ''"
                        @click="authType = 'phone'"
                      >
                        <div class="text-center">
                          <h3>По SMS</h3>
                          <span class="text-sm">Код придет на телефон</span>
                        </div>
                        <VRadio
                          inline
                          class="mt-1"
                          value="phone"
                        />
                      </div>
                    </VCol>
                  </VRow>
                </VRadioGroup>
              </VCol>
              <VCol
                v-if="authType === 'email'"
                cols="12"
                md="12"
              >
                <VRow>
                  <VCol
                    cols="12"
                    md="12"
                  >
                    <VTextField
                      v-model="email"
                      label="Эл. почта"
                      hint="Логин от личного кабинета продавца"
                      persistent-hint
                      :rules="[requiredValidator, emailValidator]"
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="12"
                  >
                    <VTextField
                      v-model="password"
                      label="Пароль"
                      hint="Пароль от кабинета продавца KASPI"
                      persistent-hint
                      :rules="[requiredValidator]"
                    />
                  </VCol>
                </VRow>
              </VCol>
              <VCol
                v-else
                cols="12"
                md="12"
              >
                <VRow>
                  <VCol
                    cols="12"
                    md="12"
                  >
                    <VTextField
                      v-model="phone"
                      label="Номер телефона"
                      hint="Номер телефона от кабинета продавца KASPI"
                      persistent-hint
                      prefix="+7"
                      :rules="[requiredValidator]"
                    />
                  </VCol>
                  <VCol
                    v-if="stage === 2"
                    cols="12"
                    md="12"
                  >
                    <VTextField
                      v-model="sms"
                      label="Код из SMS"
                      hint="Вам на телефон был отправлен SMS"
                      persistent-hint
                      :rules="[requiredValidator, lengthValidator(sms, 4)]"
                    />
                  </VCol>
                </VRow>
              </VCol>
              <VCol
                v-if="1 === 2"
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="apiToken"
                  label="Токен API"
                  hint="Его необходимо взять из личного кабинета продавца"
                  persistent-hint
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                v-if="!id && 1 === 2"
                cols="12"
                md="12"
              >
                <div class="mb-1">
                  Выберите основной город:
                </div>
                <p class="text-warning text-sm">
                  По основному городу бот будет обходит некупленные города<br>Его можно изменить в любой момент
                </p>
                <SearchListOrWriteValue
                  v-model:value="mainCityId"
                  label="cityName"
                  field-value="id"
                  hint="Для поиска введите название города"
                  search-to-select
                  api="city/get-list"
                />
              </VCol>
              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn :back-url="{ name: 'trade-shop-type', params: { type: 'kaspi' } }" />
                <SubmitBtn :preloader="isPreloader" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
    <VCol
      v-if="1 == 2"
      cols="12"
      md="5"
    >
      <FormAssistant class="mt-8" />
    </VCol>
  </VRow>
  <VRow v-else>
    <VCol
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
  action: KaspiShopForm
  subject: KaspiShop
</route>

