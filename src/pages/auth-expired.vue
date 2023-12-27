<script setup lang="ts">
import image from '@/assets/images/illustrations/it-is-great.png'
import miscMaskDark from '@/assets/images/pages/misc-mask-dark.png'
import miscMaskLight from '@/assets/images/pages/misc-mask-light.png'
import { useGenerateImageVariant } from '@core/composable/useGenerateImageVariant'
import { logout } from '@/plugins/auth/service'
import ErrorHeader from '@core/components/ErrorHeader.vue'

const authThemeMask = useGenerateImageVariant(miscMaskLight, miscMaskDark)

logout()
</script>

<template>
  <div class="misc-wrapper">
    <h2 class="mb-3">
      Авторизация истекла 🔐
    </h2>
    <p class="mb-2">
      Требуется перезайти в личный кабинет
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
        :src="image"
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
