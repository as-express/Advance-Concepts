<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { emailValidator, requiredValidator } from '@validators'

const formData = ref({
  integrationTypeId: 'kp',
  config: {
    authType: 'email',
    login: null,
    password: null,
  },
})

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const {
  sendPost,
} = senderRequest()

const sendForm = async () => {
  const res = <RequestResult> await sendPost('integration/form', formData.value)
  if (res.requestStatus) {

  }
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="5"
      offset="md-2"
    >
      <VCard :title="'KASPI магазин'">
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol cols="12">
                <VRadioGroup
                  v-model="formData.config.authType"
                  class="custom-radio-options"
                >
                  <VRow>
                    <VCol
                      cols="12"
                      md="6"
                    >
                      <div
                        class="custom-option d-flex flex-column align-center rounded cursor-pointer"
                        :class="formData.config.authType === 'email' ? 'active' : ''"
                        @click="formData.config.authType = 'email'"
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
                        :class="formData.config.authType === 'phone' ? 'active' : ''"
                        @click="formData.config.authType = 'phone'"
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
                v-if="formData.config.authType === 'email'"
                cols="12"
                md="12"
              >
                <VRow>
                  <VCol
                    cols="12"
                    md="12"
                  >
                    <VTextField
                      v-model="formData.config.login"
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
                      v-model="formData.config.password"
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
                      v-model="formData.login"
                      :label="'Номер телефона'"
                      :hint="'Номер телефона от KASPI PAY'"
                      persistent-hint
                      prefix="+7"
                      :rules="[requiredValidator]"
                    />
                  </VCol>
                </VRow>
              </VCol>
              <VCol
                cols="12"
                class="text-right"
              >
                <VBtn type="submit">
                  Отправить
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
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
