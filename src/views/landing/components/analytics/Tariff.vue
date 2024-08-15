<script lang="ts" setup>
import congoImg from '@/assets/images/illustrations/girl-presents.png'
</script>

<template>
  <section id='price' class="mb-12">
    <div class="text-center mt-16 mb-16">
      <div class="text-md-h4 text-h5 font-weight-bold">
        Стоимость сервиса
      </div>
      <div class="mt-2 text-secondary font-weight-semibold">
        Пользуясь нашим сервисом, Вы экономите десятки часов. Время - деньги<br>
      </div>
    </div>
    <div class="d-flex justify-center">
      <VCard>
        <div class="d-flex justify-space-between align-center w-100">
          <VCardText class="d-flex justify-space-between">
            <div class="pt-6 pb-6 text-center text-lg-left">
              <h6 class="text-h6">
                50 000 ₸/мес
              </h6>
              <p class="mb-2 mt-2">
                Начните пользоваться уже сейчас
              </p>
              <VBtn
                class="mt-4 pulse-btn-success"
                color="success"
                :to="{ name: 'register' }"
              >
                Попробовать бесплатно
              </VBtn>
            </div>
          </VCardText>
          <div class="mr-8 d-sm-flex align-end pt-5 align-end h-100 d-none">
            <VImg
              :src="congoImg"
              width="200"
            />
          </div>
        </div>
      </VCard>
    </div>
  </section>
</template>
