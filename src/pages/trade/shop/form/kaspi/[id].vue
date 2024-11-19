<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { emailValidator, lengthValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import { getUserData } from '@/app/router/utils'
import { useSocketIO } from '@/shared/socket.io'

const currentRouter = useRouter()
const currentRoute = useRoute()
const { socket } = useSocketIO()

const id = ref(null)
const authType = ref('email')
const email = ref('')
const phone = ref('')
const password = ref('')
const sms = ref(null)
const stage = ref(1)
const isNew = currentRoute.params.id === 'new'
const allowEmailBtn = ref(true)

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isRequestingPassword = ref(false)

const { sendPost, sendGet } = senderRequest()

const entityNotFound = ref(false)
const userData = getUserData()

socket.on(`SHOP_AUTH_${userData.partnerId}`, () => {
  isRequestingPassword.value = false
  currentRouter.push('/trade/shop/kaspi/')
})

const fetch = async () => {
  isPreloader.value = true
  if (isNew) {
    isPreloader.value = false
    return
  }

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-by-id', { id: currentRoute.params.id })
  )

  if (requestStatus) {
    const { entity } = data

    if (entity) {
      id.value = entity.id
      authType.value = entity.authType
      if (authType.value === 'email') {
        email.value = entity.login
        password.value = entity.password
      } else phone.value = entity.login
    } else entityNotFound.value = true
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

  const { requestStatus } = <RequestResult>await sendPost('shop/form', formData)

  if (requestStatus) {
    if (authType.value === 'email')
      return currentRouter.push('/trade/shop/kaspi/')

    if (stage.value === 1) stage.value = 2
    else isRequestingPassword.value = true
  }

  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid) await sendForm()
  })
}

const getTitle = () => {
  if (id.value) return 'Редактировать KASPI магазин'

  return 'Добавить KASPI магазин'
}
</script>

<template>
  <VRow v-if="!entityNotFound">
    <VCol cols="12" md="6" offset="md-3">
      <VCard :title="getTitle()">
        <VCardText>
          <VRow>
            <VCol cols="12">
              <VAlert class="text-warning text-sm mb-4 mt-n1">
                Для работы системы необходим доступ к Вашему кабинету KASPI.<br />
                Вы можете быть спокойны. Данные шифруются и не разглашаются.<br />
                Если сомневаетесь, можем подписать договор и NDA.
              </VAlert>
              <VRadioGroup v-model="authType" class="custom-radio-options">
                <VRow>
                  <VCol cols="12" md="6">
                    <button
                      :disabled="!allowEmailBtn"
                      class="custom-option d-flex flex-column align-center rounded cursor-pointer w-100"
                      :class="authType === 'email' ? 'active' : ''"
                      @click="authType = 'email'"
                    >
                      <div class="text-center">
                        <h3>По эл. почте</h3>
                        <span class="text-sm">Логин от KASPI кабинета</span>
                      </div>
                      <VRadio
                        :disabled="!allowEmailBtn"
                        inline
                        value="email"
                        class="mt-1"
                      />
                    </button>
                  </VCol>
                  <VCol cols="12" md="6">
                    <button
                      class="custom-option d-flex flex-column align-center rounded cursor-pointer w-100"
                      :class="authType === 'phone' ? 'active' : ''"
                      @click="authType = 'phone'"
                    >
                      <div class="text-center">
                        <h3>По SMS</h3>
                        <span class="text-sm">Код придет на телефон</span>
                      </div>
                      <VRadio inline class="mt-1" value="phone" />
                    </button>
                  </VCol>
                </VRow>
              </VRadioGroup>
            </VCol>

            <VCol v-if="authType === 'email'" cols="12" md="12">
              <VForm
                ref="refForm"
                v-model="isFormValid"
                @submit.prevent="onSubmit"
              >
                <VTextField
                  v-model="email"
                  class="mb-2"
                  label="Эл. почта"
                  hint="Логин от личного кабинета продавца"
                  persistent-hint
                  :rules="[requiredValidator, emailValidator]"
                />
                <VTextField
                  v-model="password"
                  label="Пароль"
                  hint="Пароль от кабинета продавца KASPI"
                  persistent-hint
                  :rules="[requiredValidator]"
                />
                <div class="mt-4 d-flex justify-space-between">
                  <VBtn
                    variant="tonal"
                    color="secondary"
                    to="/trade/shop/kaspi"
                  >
                    <VIcon icon="tabler-chevron-left" class="mr-1" />
                    Назад
                  </VBtn>
                  <SubmitBtn :preloader="isPreloader" />
                </div>
              </VForm>
            </VCol>
            <VCol v-else cols="12" md="12">
              <VForm
                ref="refForm"
                v-model="isFormValid"
                @submit.prevent="onSubmit"
              >
                <VTextField
                  v-model="phone"
                  :disabled="isRequestingPassword"
                  label="Номер телефона"
                  hint="Номер телефона от кабинета продавца KASPI"
                  persistent-hint
                  prefix="+7"
                  :rules="[requiredValidator]"
                />
                <VTextField
                  v-if="stage === 2"
                  v-model="sms"
                  :disabled="isRequestingPassword"
                  label="Код из SMS"
                  hint="Вам на телефон был отправлен SMS"
                  persistent-hint
                  :rules="[requiredValidator, lengthValidator(sms, 4)]"
                />
                <p v-if="isRequestingPassword" class="text-info my-2">
                  <VProgressCircular
                    indeterminate
                    color="cyan"
                    :width="2"
                    size="x-small"
                  />
                  Переведем вас на главную страницу,когда получим пароль от
                  Каспи.
                </p>
                <div class="mt-4 d-flex justify-space-between">
                  <VBtn
                    variant="tonal"
                    color="secondary"
                    to="/trade/shop/kaspi"
                  >
                    <VIcon icon="tabler-chevron-left" class="mr-1" />
                    Назад
                  </VBtn>
                  <SubmitBtn :preloader="isPreloader" />
                </div>
              </VForm>
            </VCol>
          </VRow>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
  <VRow v-else>
    <VCol cols="12">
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
