<script setup lang="ts">
import { VForm } from 'vuetify/components'
import Swal from 'sweetalert2'
import authV2RegisterIllustrationBorderedDark from '@/assets/images/pages/auth-v2-register-illustration-bordered-dark.png'
import authV2RegisterIllustrationBorderedLight from '@/assets/images/pages/auth-v2-register-illustration-bordered-light.png'
import authV2RegisterIllustrationDark from '@/assets/images/pages/auth-v2-register-illustration-dark.png'
import authV2RegisterIllustrationLight from '@/assets/images/pages/auth-v2-register-illustration-light.png'
import authV2MaskDark from '@/assets/images/pages/misc-mask-dark.png'
import authV2MaskLight from '@/assets/images/pages/misc-mask-light.png'
import { useGenerateImageVariant } from '@core/composable/useGenerateImageVariant'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'
import { emailValidator, phoneValidator, requiredValidator } from '@validators'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

const refVForm = ref<VForm>()
const isConfirmCode = ref(false)
const router = useRouter()

const getInviterId = () => {
  let inviteId = router?.currentRoute?.value?.query?.productId

  if (!inviteId)
    inviteId = localStorage.getItem('inviterId')

  return inviteId || 0
}

const formData = ref({
  name: '',
  companyName: '',
  email: '',
  phone: '',
  inviteId: getInviterId(),
  code: undefined,
})

const isAcceptPrivacyPolicy = ref(false)

const currentTheme = themeConfig.app.theme

const {
  sendPost,
} = senderRequest()

const register = async () => {
  const { requestStatus } = <RequestResult> await sendPost('partner/register', formData.value)

  if (requestStatus)
    await router.push('/thankyou')
}

const confirmCode = async () => {
  const { requestStatus, data } = <RequestResult> await sendPost('partner/register-confirm-code', formData.value)

  if (requestStatus){
    isConfirmCode.value = true
    await nextTick(); 
  }

}

const imageVariant = useGenerateImageVariant(
  authV2RegisterIllustrationLight,
  authV2RegisterIllustrationDark, authV2RegisterIllustrationBorderedLight,
  authV2RegisterIllustrationBorderedDark,
  true,
)

const authThemeMask = useGenerateImageVariant(authV2MaskLight, authV2MaskDark)

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid) {
        if (!isAcceptPrivacyPolicy.value) {
          return Swal.fire({
            target: '.v-application',
            title: 'Требуется согласие  с пользовательским соглашением',
            icon: 'error',
          })
        }
        !isConfirmCode.value ? confirmCode() : register() 
      }
    })
}
</script>

<template>
  <VRow
    no-gutters
    class="auth-wrapper"
  >
    <VCol
      lg="8"
      class="d-none d-lg-flex"
    >
      <div class="position-relative auth-bg rounded-lg w-100 ma-8 me-0">
        <div class="d-flex align-center justify-center w-100 h-100">
          <VImg
            max-width="441"
            :src="imageVariant"
            class="auth-illustration mt-16 mb-2"
          />
        </div>

        <VImg
          class="auth-footer-mask"
          :src="authThemeMask"
        />
      </div>
    </VCol>

    <VCol
      cols="12"
      lg="4"
      class="d-flex align-center justify-center"
    >
      <VCard
        flat
        :max-width="500"
        class="mt-12 mt-sm-0 pa-4"
        v-if="!isConfirmCode"
      >
        <VCardText>
          <VNodeRenderer
            :nodes="currentTheme === 'dark' ? themeConfig.app.logo : themeConfig.app.logoLight"
            class="app-logo mb-4"
          />
          <h5 class="text-h5 font-weight-semibold mb-2">
            Регистрация в DEMETRA 🚀
          </h5>
          <p class="mb-0">
            Прокачай онлайн продажи на максимум!
          </p>
        </VCardText>

        <VCardText>
          <VForm
            ref="refVForm"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="formData.name"
                  :rules="[requiredValidator]"
                  label="Имя"
                />
              </VCol>

              <VCol cols="12">
                <VTextField
                  v-model="formData.companyName"
                  :rules="[requiredValidator]"
                  label="Название компании"
                />
              </VCol>

              <VCol cols="12">
                <VTextField
                  v-model="formData.email"
                  :rules="[requiredValidator, emailValidator]"
                  label="Эл. почта"
                  type="email"
                />
              </VCol>

              <VCol cols="12">
                <VTextField
                  v-model="formData.phone"
                  mask="##-##"
                  label="Номер телефона"
                  prefix="+7"
                  type="number"
                  :rules="[requiredValidator, phoneValidator]"
                />
              </VCol>

              <VCol cols="12">
                <div class="d-flex align-center mb-2">
                  <VCheckbox
                    id="privacy-policy"
                    v-model="isAcceptPrivacyPolicy"
                    inline
                  />
                  <VLabel
                    for="privacy-policy"
                    class="pt-1"
                    style="opacity: 1;"
                  >
                    <span class="me-1">Я согласен с</span>
                    <RouterLink
                      :to="{ name: 'privacy-policy' }"
                      class="text-primary"
                      target="_blank"
                    >
                      пользовательским соглашением
                    </RouterLink>
                  </VLabel>
                </div>

                <VBtn
                  block
                  type="submit"
                >
                  Регистрация
                </VBtn>
              </VCol>

              <VCol
                cols="12"
                class="text-center text-base"
              >
                <span>У Вас уже есть аккаунт?</span>
                <RouterLink
                  class="text-primary ms-2"
                  :to="{ name: 'login' }"
                >
                  Войти
                </RouterLink>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
      <VCard
        flat
        :max-width="500"
        class="mt-12 mt-sm-0 pa-4"
        v-else
      >
        <VCardText>
          <VNodeRenderer
            :nodes="currentTheme === 'dark' ? themeConfig.app.logo : themeConfig.app.logoLight"
            class="app-logo mb-4"
          />
          <h5 class="text-h5 font-weight-semibold mb-2">
            Регистрация в DEMETRA 🚀
          </h5>
          <!-- <p class="mb-0">
            Прокачай онлайн продажи на максимум!
          </p> -->
          <p class="mb-0">
            Мы отправили вам код подтверждения на почту <b>{{ formData.email }}</b>
          </p>
        </VCardText>

        <VCardText>
          <VForm
            ref="refVForm"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="formData.code"
                  :rules="[requiredValidator]"
                  label="Код"
                />
              </VCol>


              <VCol cols="12">
                <VBtn
                  block
                  type="submit"
                >
                  Подтвердить код
                </VBtn>
              </VCol>

              <VCol
                cols="12"
                class="text-center text-base"
              >
                <span>У Вас уже есть аккаунт?</span>
                <RouterLink
                  class="text-primary ms-2"
                  :to="{ name: 'login' }"
                >
                  Войти
                </RouterLink>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>

<style lang="scss">
@use "@core/scss/template/pages/page-auth.scss";
</style>

<route lang="yaml">
meta:
  layout: blank
  action: read
  subject: Auth
  redirectIfLoggedIn: true
  notRequireAuth: true
</route>
