<script lang="ts" setup>
import { ref } from 'vue'
import AnalitycsScreen from '@/assets/images/landing/analytics/analytics-screeen.png'
import LaptopScreen from '@/assets/images/landing/analytics/laptop.png'
import ZoomImg from '@/assets/images/landing/analytics/zoom-removebg-preview.png'

const isZoomed = ref(false)

function toggleZoom() {
  isZoomed.value = !isZoomed.value
}

function handleClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (target.tagName.toLowerCase() !== 'img') {
    isZoomed.value = false
  }
}
</script>

<template>
  <section class="auth-wrapper pb-32" @click="handleClick">
    <div class="layout-page-content pb-0 pt-0">
      <div
        class="rounded-lg pa-important w-100 mb-100 ms-0 d-flex align-center justify-center flex-column"
      >
        <div class="text-center mb-16">
          <div class="text-md-h4 text-h5 font-weight-bold">
            Откройте новые горизонты с высокомаржинальными товарами! 🚀
          </div>
          <div class="mt-2 mb-10 text-secondary font-weight-semibold">
            Наша аналитика предоставляет вам мощные инструменты для глубокого
            анализа рынка, <br />
            позволяя выявлять наиболее выгодные предложения и максимизировать
            ваш доход. <br />
          </div>
          <div class="text-center mt-4">
            <VBtn
              class="mt-6 pulse-btn-info"
              color="info"
              size="large"
              :to="{ name: 'register' }"
            >
              Начать бесплатно
            </VBtn>
          </div>
        </div>
        <div class="laptop cursor-lupa">
          <img :src="LaptopScreen" alt="" />
          <div>
            <img
              :src="AnalitycsScreen"
              alt=""
              @click.stop="toggleZoom"
              class="cursor-lupa"
              :class="{ zoomed: isZoomed }"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
section {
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
  max-width: 60rem;
  height: auto;
  position: relative;
}

.pa-important {
  padding-top: 12rem !important;
}

.laptop img {
  width: 100%;
}

.laptop div {
  position: absolute;
  width: 69.7%;
  height: 82.3%;
  background: #000;
  top: 7%;
  left: 16.6%;
}

.laptop div img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 1% 100%;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.laptop div img.zoomed {
  transform: scale(1.5); /* Увеличение изображения в 2 раза */
}

.cursor-lupa:hover {
  cursor: zoom-in !important;
}
</style>

<style lang="scss">
@use '@core/scss/template/pages/page-auth.scss';
</style>
