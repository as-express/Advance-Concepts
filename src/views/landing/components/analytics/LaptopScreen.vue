<script lang="ts" setup>
import AnalitycsScreen from '@/assets/images/landing/analytics/analytics-screen.png'
import LaptopScreen from '@/assets/images/landing/analytics/laptop.png'
</script>

<template>
  <section class="auth-wrapper pb-32">
    <div class="layout-page-content pb-0 pt-0">
      <div
        class="rounded-lg pa-important w-100 mb-100 ms-0 d-flex align-center justify-center flex-column"
      >
        <div class="text-center mb-16">
        <div class="text-md-h4 text-h5 font-weight-bold">
            Откройте новые горизонты с высокомаржинальными товарами! 🚀
        </div>
        <div class="mt-2 mb-10 text-secondary font-weight-semibold">
            Наше решение предоставляет вам мощные инструменты для глубокого анализа рынка, <br>
            позволяя выявлять наиболее выгодные предложения и максимизировать ваш доход.  <br>
        </div>
        <VBtn
                style="width: 300px"
                class="pulse-btn-success"
                color="success"
                size="large"
                :to="{ name: 'register' }"
              >
                Попробовать бесплатно
              </VBtn>
        </div>
        <div class="laptop">
          <img :src="LaptopScreen" alt="" />
          <div><img :src="AnalitycsScreen" alt="" ></img></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
section{
  justify-content: center;
  display: flex;
  align-items: center;
}
.main-block {
  min-block-size: 100vh;
}

body {
  background-repeat: repeat;
}

.laptop {
  width: 100%;
  max-width: 80rem;
  position: relative;
}

.pa-important {
    padding-top: 12rem !important
}

.laptop img {
  width: 100%;
}

.laptop div {
  position: absolute;
  width: 67.7%;
  height: 81.3%;
  background: #000;
  top: 7.1%;
  left: 17.5%;
}

.laptop div img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 45% 100%;

}
</style>

<style lang="scss">
@use '@core/scss/template/pages/page-auth.scss';
</style>
