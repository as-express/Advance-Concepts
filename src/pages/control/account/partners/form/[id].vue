<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { emailValidator, phoneValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'

const {
  sendGet,
  sendPost,
} = senderRequest()

const formData = ref({
  id: null,
  name: '',
  company: '',
  email: '',
  phone: '',
  status: true,
  isTest: false,
})

const currentRouter = useRouter()
const currentRoute = useRoute()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isSendForm = ref(false)
const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('partner/get-by-id', { id: currentRoute.params.id })

  if (requestStatus) {
    const { entity } = data

    if (entity) {
      formData.value = entity
      formData.value.isTest = false
    }
    else { entityNotFound.value = true }
  }
  isPreloader.value = false
}

fetch()

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('partner/form', formData.value)
  if (requestStatus)
    await currentRouter.push('/control/account/partners/')

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const getTitle = () => {
  return currentRoute.params.id === 'new' ? 'Добавить партнера' : 'Редактировать партнера'
}

const types = [
  {
    label: 'Позитивное',
    value: 'success',
  },
  {
    label: 'Информационное',
    value: 'info',
  },
  {
    label: 'Важное',
    value: 'warning',
  },
  {
    label: 'Критическое',
    value: 'error',
  },
]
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
                <VTextField
                  v-model="formData.name"
                  :rules="[requiredValidator]"
                  label="Имя"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.company"
                  :rules="[requiredValidator]"
                  label="Название компании"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.email"
                  label="Эл. почта"
                  hint="На почту будет выслан пароль для входа"
                  persistent-hint
                  :rules="[requiredValidator, emailValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.phone"
                  label="Номер телефона"
                  prefix="+7"
                  type="number"
                  maxlength="3"
                  :rules="[requiredValidator, phoneValidator]"
                />
                <div class="mt-3">
                  <VCheckbox
                    v-model="formData.isTest"
                    color="success"
                    label="Активировать / продлить тестовый период (3 дня)"
                  />
                  <div class="text-error text-sm">
                    Внимание! Данную функцию использовать только для тех, кто не оплачивал никогда!
                  </div>
                </div>
              </VCol>
              <VCol
                cols="12"
                md="12"
                class="mt-n3"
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
  action: PartnerForm
  subject: Partner
  navActiveLink: control-account-partners
</route>
