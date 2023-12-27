<script setup lang="ts">
import pages500 from '@/assets/images/illustrations/oh-man.png'
import miscMaskDark from '@/assets/images/pages/misc-mask-dark.png'
import miscMaskLight from '@/assets/images/pages/misc-mask-light.png'

import { useGenerateImageVariant } from '@core/composable/useGenerateImageVariant'
import { logout } from '@/plugins/auth/service'

const authThemeMask = useGenerateImageVariant(miscMaskLight, miscMaskDark)

logout()
</script>

<template>
  <div class="misc-wrapper">
    <h2 class="mb-3">
      Под Вашим аккаунтом кто-то вошёл! 👨🏻‍💻
    </h2>
    <p class="mb-2">
      Разрешено только одному пользователю использовать аккаунт.<br>
      <span class="text-error">Если это не Вы или Ваш знакомый, немедленно смените пароль!</span>
    </p>
    <VBtn
      to="/login"
      class="mt-4 mb-12"
    >
      Перезайти в кабинет
    </VBtn>

    <!-- 👉 Image -->
    <div class="misc-avatar w-100 text-center">
      <VImg
        :src="pages500"
        alt="Coming Soon"
        :max-width="200"
        class="mx-auto"
      />
    </div>

    <VImg
      :src="authThemeMask"
      class="misc-footer-img d-none d-md-block"
    />
  </div>
</template>

<style lang="scss">
@use "@core/scss/template/pages/misc.scss";
</style>

<route lang="yaml">
meta:
  layout: blank
  redirectIfLoggedIn: true
  notRequireAuth: true
</route>
