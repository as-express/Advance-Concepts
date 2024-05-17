<script setup lang="ts">
import { VForm } from 'vuetify/components'
import { confirmedValidator, minLengthValidator, requiredValidator } from '@validators'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'

const { formatDate } = formatUtils()

const isCurrentPasswordVisible = ref(false)
const isNewPasswordVisible = ref(false)
const isConfirmPasswordVisible = ref(false)
const smsVerificationNumber = ref('+1(968) 819-2547')
const isTwoFactorDialogOpen = ref(false)

const {
  sendGet,
  sendPost,
} = senderRequest()

const refVForm = ref<VForm>()

const formData = ref({
  currentPassword: null,
  newPassword: null,
  confirmPassword: null,
})

const changePassword = async () => {
  const res = <RequestResult> await sendPost('general/user/profile/change-password', formData.value)

  if (res.requestStatus) {
    refVForm.value?.reset()
    refVForm.value?.resetValidation()
  }
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        return changePassword()
    })
}


</script>

<template>
  <VRow>
    <VCol cols="12">
      <VCard title="Сменить пароль">
        <VCardText>
          <VAlert
            variant="tonal"
            color="warning"
            class="mb-4"
          >
            <span>{{ $t('pages.profile.min-8-character') }}</span>
          </VAlert>

          <VForm
            ref="refVForm"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.currentPassword"
                  :label="$t('pages.common.current-password')"
                  :type="isCurrentPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isCurrentPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  :rules="[requiredValidator]"
                  @click:append-inner="isCurrentPasswordVisible = !isCurrentPasswordVisible"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="formData.newPassword"
                  :label="$t('pages.common.new-password')"
                  :type="isNewPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isNewPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  :rules="[requiredValidator, minLengthValidator(formData.newPassword, 8)]"
                  @click:append-inner="isNewPasswordVisible = !isNewPasswordVisible"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="formData.confirmPassword"
                  :label="$t('pages.common.confirm-password')"
                  :type="isConfirmPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isConfirmPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  :rules="[requiredValidator, confirmedValidator(formData.newPassword, formData.confirmPassword)]"
                  @click:append-inner="isConfirmPasswordVisible = !isConfirmPasswordVisible"
                />
              </VCol>

              <VCol cols="12">
                <VBtn type="submit">
                  {{$t('pages.common.change-password')}}
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>
