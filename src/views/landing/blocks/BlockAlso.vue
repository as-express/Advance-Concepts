<script lang="ts" setup>
import IntegrationLeftover from '@/views/landing/blocks/also/IntegrationLeftover.vue'
import ProductAnalytics from '@/views/landing/blocks/also/ProductAnalytics.vue'

const teams = [
  {
    name: 'Андрей',
    position: 'Директор',
  },
  {
    name: 'Дмитрий',
    position: 'Руководитель',
  },
  {
    name: 'Кирилл',
    position: 'Менеджер',
    img: 'https://i.ibb.co/fQJmXtC/photo-2023-04-03-12-46-51.jpg',
  },
  {
    name: 'Аманат',
    position: 'Менеджер',
    img: 'https://i.ibb.co/LJY9WzN/Whats-App-Image-2023-04-07-at-23-33-26.jpg',
  },
  {
    name: 'Анастасия',
    position: 'Менеджер',
    img: 'https://i.ibb.co/5sCkmBX/photo-2023-04-03-12-49-22.jpg',
  },
  {
    name: 'Диана',
    position: 'Менеджер',
    img: 'https://i.ibb.co/XZG19g2/12.jpg',
  },
  {
    name: 'Богдан',
    position: 'Разработчик',
    img: 'https://i.ibb.co/PtkKjCh/photo-2023-02-26-23-40-52.jpg',
  },
]
</script>

<template>
  <section class="mb-12">
    <div class="text-center mt-16 mb-16">
      <h1 class="text-h4 text-uppercase font-weight-bold">
        Это ещё не всё
      </h1>
      <div class="mt-2 text-secondary font-weight-semibold">
        Пристегнитесь!
      </div>
    </div>
    <VRow class="justify-center">
      <VCol
        cols="12"
      >
        <IntegrationLeftover />
      </VCol>
      <VCol cols="12">
        <ProductAnalytics />
      </VCol>
    </VRow>
  </section>
</template>
