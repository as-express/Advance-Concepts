<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { emailValidator, lengthValidator, requiredValidator } from '@validators'
import FormAssistant from '@/views/help/assistant/FormAssistant.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'

const currentRouter = useRouter()
const currentRoute = useRoute()

const id = ref(null)
const authType = ref('email')
const email = ref('')
const phone = ref('')
const password = ref('')
const sms = ref(null)
const apiToken = ref('')
const stage = ref(1)

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const {
  sendPost,
  sendGet,
} = senderRequest()

const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('integration/get-by-id', { id: currentRoute.params.id })

  if (requestStatus) {
    const { entity } = data

    if (entity) {
      const { config } = entity

      id.value = entity.id
      authType.value = config.authType
      if (authType.value === 'email') {
        email.value = config.login
        password.value = config.password
      }
      else {
        phone.value = config.login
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
    integrationTypeId: 'kp',
    config: {
      authType: authType.value,
      login: authType.value === 'email' ? email.value : phone.value,
      password: authType.value === 'email' ? password.value : sms.value,
      apiToken: apiToken.value,
    },
  }

  const { requestStatus } = <RequestResult> await sendPost('integration/form', formData)

  if (requestStatus) {
    if (authType.value === 'email')
      return currentRouter.push('/trade/shop/kp/')

    if (stage.value === 1)
      stage.value = 2
    else return currentRouter.push('/trade/shop/kp/')
  }

  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}
</script>

<template>
  <VRow v-if="!entityNotFound">
    <VCol
      cols="12"
      md="5"
      offset="md-2"
    >
      <VCard title="KASPI магазин">
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol cols="12">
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
                      :label="'Эл. почта'"
                      :hint="'Логин от личного кабинета продавца'"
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
                      :label="'Пароль'"
                      :hint="'Пароль от личного кабинета продавца'"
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
                      :label="'Номер телефона'"
                      :hint="'Номер телефона от KASPI PAY'"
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
                      :label="'Код из SMS'"
                      :hint="'Вам на телефон был отправлен SMS'"
                      persistent-hint
                      :rules="[requiredValidator, lengthValidator(sms, 4)]"
                    />
                  </VCol>
                </VRow>
              </VCol>
              <VCol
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
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn :back-url="{ name: 'trade-shop-type', params: { type: 'kp' } }" />
                <SubmitBtn :preloader="isPreloader" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
    <VCol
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

