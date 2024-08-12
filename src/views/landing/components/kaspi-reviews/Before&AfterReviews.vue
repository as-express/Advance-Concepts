<script lang="ts" setup>
import PerekatiPole from '@/assets/images/testImg/perekati_pole-removebg-preview (1).png'

</script>

<template>
  <div class="text-center mb-16 mt-16">
    <div class="text-md-h4 text-h5 font-weight-bold">Статистика</div>
  </div>
  <div class="d-flex justify-center gap-10 media">
    <VCard class="pa-4 media3" style="height: 100%; width: 50%">
        <div class="font-weight-bold text-lg">🎯 Отзывы до нас</div>
      <VDivider />

      <VCardText class="text-medium-emphasis pa-6">
        <div class="imagercont">
          <VImg :src="PerekatiPole" </VImg>
        </div>
        <div>
          <div class="text-h4 font-weight-black">20%</div>
        <VProgressLinear
          bg-color="surface-variant"
          class="mb-6"
          color="light-warning"
          height="10"
          model-value="20"
          rounded="pill"
        ></VProgressLinear>
        </div>
        <div>За последние 14 дней</div>
      </VCardText>
    </VCard>
    <div class="d-flex flex-column media2">
    <div class="w-100 h-100">
      <VCard class="pa-4">
        <VCardTitle class="text-lg font-weight-bold">
          Отзывы c нами
        </VCardTitle>
        <VCardText class="font-weight-bold mt-4">Увеличиваем получение обратной связи в среднем в 3-4 раза</VCardText>
        <VCardText>
          <div class="text-h4 font-weight-black">70%</div>
          <VProgressLinear
            color="primary"
            height="22"
            model-value="70"
            rounded="lg"
          >
          </VProgressLinear>

          <div class="d-flex justify-space-between py-3"></div>
        </VCardText>
      </VCard>
    </div>
    <div>
      <VCard id="works" class="relative bg-surface py-5 sm:py-16 lg:py-24 rounded">
      <div class="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div class="max-w-2xl mx-auto text-center">
            <div class="text-4xl font-extrabold mx-auto md:text-6xl lg:text-5xl">Что мы сделали?</div>

        </div>
        <div class="relative mt-12 lg:mt-20">
            <div class="absolute inset-x-0 hidden xl:px-44 top-2 md:block md:px-20 lg:px-28"><img alt="" loading="lazy" width="1000" height="500" decoding="async" data-nimg="1" class="w-full" style="color:transparent" src="https://cdn.rareblocks.xyz/collection/celebration/images/steps/2/curved-dotted-line.svg">
            </div>
            <div class="relative grid grid-cols-1 text-center gap-y-12 md:grid-cols-3 gap-x-12">
                <div>
                    <div
                        class="flex items-center justify-center w-16 h-16 mx-auto bg-white border-2 border-gray-200 rounded-full shadow">
                        <span class="text-xl font-semibold text-gray-700">1</span>
                    </div>
                    <div class="mt-6 text-xl font-semibold leading-tight md:mt-10">Автоматизация</div>
                    <p class="mt-4">
                        Мы забрали на себя ответственность по обратной связи с вашим покупателем
                    </p>
                </div>
                <div>
                    <div
                        class="flex items-center justify-center w-16 h-16 mx-auto bg-white border-2 border-gray-200 rounded-full shadow">
                        <span class="text-xl font-semibold text-gray-700">2</span>
                    </div>
                    <div class="mt-6 text-xl font-semibold leading-tight md:mt-10">Увелечение конверсии</div>
                    <p class="mt-4">
                        Как результат, получаем больше отзывов на завершенные заказы
                    </p>
                    
                </div>
                <div>
                    <div
                        class="flex items-center justify-center w-16 h-16 mx-auto bg-white border-2 border-gray-200 rounded-full shadow">
                        <span class="text-xl font-semibold text-gray-700">3</span>
                    </div>
                    <div class="mt-6 text-xl font-semibold leading-tight md:mt-10">Клиентский опыт</div>
                    <p class="mt-4">
                        Ваш покупатель оставляет отзыв всего в один клик
                    </p>
                    
                </div>
                
            </div>
            <div  class="d-flex my-5">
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
    <div class="absolute inset-0 m-auto max-w-xs h-[357px] blur-[118px] sm:max-w-md md:max-w-lg"
        style="background:radial-gradient(1.89deg, rgba(34, 78, 95, 0.4) -1000%, rgba(191, 227, 205, 0.26) 1500.74%, rgba(34, 140, 165, 0.41) 56.49%, rgba(28, 47, 99, 0.11) 1150.91%)">
    </div>
  </VCard>
      </div>
  </div>
  </div>
  
</template>

<style scoped lang="scss">
.imagercont{
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  width: 100%;
  height: 100%
}

.imagercont img {
  width: 100%;
  height: 100%
}

@media(max-width: 1300px) {
.media {
  flex-direction: column;
  gap: 20px;
}

.media2 {
  gap: 20px
}

.media3 {
  margin: auto;
  width: 100% !important;
}
}
</style>