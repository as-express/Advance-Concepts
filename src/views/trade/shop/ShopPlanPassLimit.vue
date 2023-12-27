<template>
  <div
    class="position-absolute w-100 h-100 d-flex flex-column align-center justify-center gap-6"
    style="z-index:1"
  >
    <div class="text-center">
      <h3 class="text-uppercase">
        Вы превысили ограничение по товарам
      </h3>
      <div>
        <div class="mt-2">
          Повысьте тариф, либо снимите часть товаров с продажи
        </div>
      </div>
    </div>
    <div class="d-flex">
      <VBtn
        color="success"
        :to="{ name: 'plan' }"
      >
        Сменить тариф
      </VBtn>
    </div>
  </div>
</template>
