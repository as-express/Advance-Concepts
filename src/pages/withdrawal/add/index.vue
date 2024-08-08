<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { betweenValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import { getUserData } from '@/app/router/utils'

const {
  sendGet,
  sendPost,
} = senderRequest()

const formData = ref({
  type: 'kaspi',
  sum: null,
  requisites: '',
})

const userData = getUserData()
const currentRouter = useRouter()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isSendForm = ref(false)

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('general/user/withdrawal/form', {...formData.value, userData})
  if (requestStatus)
    await currentRouter.push('/withdrawal/')

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const types = [
  {
    label: 'Перевод на KASPI',
    value: 'kaspi',
  },
  {
    label: 'Перевод на карту любого банка',
    value: 'card-bank',
  },
  {
    label: 'Наличными',
    value: 'cash',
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
        v-if="!isPreloader"
        title="Заявка на вывод средств"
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
                <VAlert
                  variant="outlined"
                  color="warning"
                >
                  На данный момент вывод осуществляется в ручном режиме<br>
                  С Вами свяжется менеджер и отправит средства.
                </VAlert>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <span>Способ получения средств</span>
                <VRadioGroup
                  v-model="formData.type"
                  inline
                >
                  <VRadio
                    v-for="radio in types"
                    :key="radio"
                    :label="radio.label"
                    :color="radio.value"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model.number="formData.sum"
                  label="Сумма"
                  type="number"
                  :rules="[requiredValidator, betweenValidator(formData.sum, 1000, 3000000)]"
                />
              </VCol>
              <VCol
                v-if="formData.type === 'kaspi'"
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.requisites"
                  label="Номер телефона KASPI"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                v-else-if="formData.type === 'card-bank'"
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.requisites"
                  label="Номер банковской карты"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                v-else
                cols="12"
                md="12"
              >
                <div class="text-secondary">
                  Адрес получения: Желтоксана 19А, входная группа<br>График работы: Пн-Пт c 10:00 до 19:00
                </div>
              </VCol>
              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn :back-url="{ name: 'withdrawal' }" />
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
  notRequirePermission: true
</route>
