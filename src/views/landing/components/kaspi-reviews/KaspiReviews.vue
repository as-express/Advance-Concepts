<script lang="ts" setup>
import KaspiReviews from '@/assets/images/landing/kaspireviews.png'
import { themeConfig } from '@themeConfig'

const theme = computed({
  get() {
    return themeConfig.app.theme.value
  },
  set(value: typeof themeConfig.app.theme.value) {
    themeConfig.app.theme.value = value
    localStorage.setItem(`${themeConfig.app.title}-theme`, value.toString())
  },
})
</script>

<template>
  <section class="auth-wrapper mt-20">
    <div class="layout-page-content media pb-0 pt-0 pa-important">
      <div class="text-center mb-16">
        <div class="text-md-h4 text-h5 font-weight-bold">KASPI отзывы</div>
      </div>
      <div
        class="rounded-lg media pa-important-2 w-100 mb-100 ms-0 d-flex align-center justify-center gap-20"
      >
        <div
          :class="
            theme === 'light'
              ? 'relative border-gray-800 dark:border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl'
              : 'relative border-black dark:border-black bg-black border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl'
          "
        >
          <div
            :class="
              theme === 'light'
                ? 'w-[148px] zz h-[18px] bg-gray-800 top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute'
                : 'w-[148px] zz h-[18px] bg-black top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute'
            "
          ></div>
          <div
            :class="
              theme === 'light'
                ? 'h-[46px] w-[3px] bg-gray-800 absolute -start-[17px] top-[124px] rounded-s-lg'
                : 'h-[46px] w-[3px] bg-black absolute -start-[17px] top-[124px] rounded-s-lg'
            "
          ></div>
          <div
            :class="
              theme === 'light'
                ? 'h-[46px] w-[3px] bg-gray-800 absolute -start-[17px] top-[178px] rounded-s-lg'
                : 'h-[46px] w-[3px] bg-black absolute -start-[17px] top-[178px] rounded-s-lg'
            "
          ></div>
          <div
            :class="
              theme === 'light'
                ? 'h-[64px] w-[3px] bg-gray-800 absolute -end-[17px] top-[142px] rounded-e-lg'
                : 'h-[64px] w-[3px] bg-black absolute -end-[17px] top-[142px] rounded-e-lg'
            "
          ></div>
          <div
            :class="
              theme === 'light'
                ? 'rounded-[2rem] overflow-hidden w-[272px] h-[572px] bg-white dark:bg-gray-800'
                : 'rounded-[2rem] overflow-hidden w-[272px] h-[572px] bg-white dark:bg-black'
            "
          >
            <VImg :src="KaspiReviews" cover />
          </div>
        </div>
        <div class="text-center mb-16">
          <div class="text-md-h4 text-h5 font-weight-bold">Обратная связь</div>
          <div class="mt-6 text-secondary font-weight-semibold text-start">
            Наши системы автоматических рассылок помогут вам <br />
            поддерживать связь с клиентами.
          </div>
          <div class="mt-6 mb-10 text-secondary font-weight-semibold text-start">
            Информируйте их о статусе их заказа, чтобы они были <br />
            проинформированы о доставке и рекомендовали вас <br />
            друзьям и знакомым.
          </div>
            <VBtn
                style="width: 300px"
                class="pulse-btn-success m-auto"
                color="success"
                size="large"
                :to="{ name: 'register' }"
              >
                Попробовать бесплатно
              </VBtn>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.main-block {
  min-block-size: 100vh;
}

.pa-important {
  padding-top: 5rem !important;
}

.zz {
  z-index: 10;
}

@media (max-width: 992px) {
  .media {
    display: flex;
    flex-direction: column;
  }
}
</style>

<style lang="scss">
@use '@core/scss/template/pages/page-auth.scss';
</style>
