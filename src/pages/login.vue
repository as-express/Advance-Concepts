<script setup lang="ts">
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { useAppAbility } from '@/shared/plugins/casl/useAppAbility'
import { useGenerateImageVariant } from '@core/composable/useGenerateImageVariant'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'
import { emailValidator, requiredValidator } from '@validators'

import authV2LoginIllustrationBorderedDark from '@/assets/images/pages/auth-v2-login-illustration-bordered-dark.png'
import authV2LoginIllustrationBorderedLight from '@/assets/images/pages/auth-v2-login-illustration-bordered-light.png'
import authV2LoginIllustrationDark from '@/assets/images/pages/auth-v2-login-illustration-dark.png'
import authV2LoginIllustrationLight from '@/assets/images/pages/auth-v2-login-illustration-light.png'
import authV2MaskDark from '@/assets/images/pages/misc-mask-dark.png'
import authV2MaskLight from '@/assets/images/pages/misc-mask-light.png'
import { saveLoginData } from '@/shared/auth/service'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

const authThemeImg = useGenerateImageVariant(authV2LoginIllustrationLight, authV2LoginIllustrationDark, authV2LoginIllustrationBorderedLight, authV2LoginIllustrationBorderedDark, true)

const authThemeMask = useGenerateImageVariant(authV2MaskLight, authV2MaskDark)

const isPasswordVisible = ref(false)

const route = useRoute()
const router = useRouter()

const ability = useAppAbility()

const errors = ref<Record<string, string | undefined>>({
  email: undefined,
  password: undefined,
})

const isPreloader = ref(false)
const refVForm = ref<VForm>()
const email = ref('')
const password = ref('')

const currentTheme = themeConfig.app.theme

const {
  sendPost,
} = senderRequest()

const emitter = inject('emitter')

const login = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendPost('general/user/login', {
    login: email.value,
    password: password.value,
  })

  if (requestStatus) {
    const { user } = data
    const { permissions } = user

    saveLoginData(user, permissions)
    ability.update(permissions)

    if (route.query.to) { await router.replace(String(route.query.to)) }
    else {
      await router.push({ name: 'dashboard' })
      emitter.emit('myevent', 100)
    }
  }

  isPreloader.value = false
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        login()
    })
}

localStorage.removeItem('SHOP_PRODUCT_TABLE_PARAMS')
localStorage.removeItem('HALYK_SHOP_PRODUCT_TABLE_PARAMS')
localStorage.removeItem('PRODUCT_ANALYTICS_TABLE_PARAMS')
localStorage.removeItem('KASPI_REVIEW_TABLE_PARAMS')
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
            max-width="505"
            :src="authThemeImg"
            class="auth-illustration mt-16 mb-2"
          />
        </div>

        <VImg
          :src="authThemeMask"
          class="auth-footer-mask"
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
      >
        <VCardText>
          <VNodeRenderer
            :nodes="currentTheme === 'dark' ? themeConfig.app.logo : themeConfig.app.logoLight"
            class="app-logo mb-4"
          />
          <h5 class="text-h5 font-weight-semibold mb-2">
            Добро пожаловать 👋🏻
          </h5>
          <p class="mb-0">
            Укажите данные для входа
          </p>
        </VCardText>
        <VCardText>
          <VForm
            ref="refVForm"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <!-- email -->
              <VCol cols="12">
                <VTextField
                  v-model="email"
                  label="Эл. почта"
                  type="email"
                  :rules="[requiredValidator, emailValidator]"
                  :error-messages="errors.email"
                />
              </VCol>

              <!-- password -->
              <VCol cols="12">
                <VTextField
                  v-model="password"
                  label="Пароль"
                  :rules="[requiredValidator]"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  :error-messages="errors.password"
                  :append-inner-icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                />

                <div class="d-flex align-center flex-wrap justify-end mt-4 mb-4">
                  <RouterLink
                    class="text-primary ms-2 mb-1"
                    :to="{ name: 'forgot-password' }"
                  >
                    Забыли пароль?
                  </RouterLink>
                </div>

                <SubmitBtn
                  block
                  :preloader="isPreloader"
                  btn-text="Войти"
                />
              </VCol>

              <!-- create account -->
              <VCol
                cols="12"
                class="text-center"
              >
                <span>У Вас нет аккаунта?</span>
                <RouterLink
                  class="text-primary ms-2"
                  :to="{ name: 'register' }"
                >
                  Создать аккаунт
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
  redirectIfLoggedIn: true
  notRequireAuth: true
</route>
