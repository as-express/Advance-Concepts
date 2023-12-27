<script lang="ts" setup>
const formData = ref({
  integrationTypeId: 'kp',
  comment: '',
})
</script>

<template>
  <VRadioGroup
    v-model="formData.integrationTypeId"
    class="custom-radio-options cursor-pointer"
  >
    <div
      class="custom-option d-flex rounded-t"
      :class="formData.integrationTypeId === 'kp' ? 'active' : ''"
      @click="formData.integrationTypeId = 'kp'"
    >
      <VRadio
        inline
        value="kp"
        class="mt-n4"
      />
      <div class="w-100">
        <div class="d-flex justify-space-between">
          <h5 class="text-base font-weight-medium">
            KASPI - магазин
          </h5>
          <div class="text-sm text-success">
            Популярное
          </div>
        </div>
        <span class="text-sm">Бот опускает / поднимает цены, мониторит позиции и т.д.</span>
      </div>
    </div>
    <div
      class="custom-option d-flex"
      :class="formData.integrationTypeId === 'ko' ? 'active' : ''"
      @click="formData.integrationTypeId = 'ko'"
    >
      <VRadio
        inline
        class="mt-n4"
        value="ko"
      />
      <div class="w-100">
        <div class="d-flex justify-space-between">
          <h5 class="text-base font-weight-medium">
            KASPI - заказы
          </h5>
        </div>
        <span class="text-sm">Принимайте, выдавайте заказы прямо в DEMETRA!</span>
      </div>
    </div>
    <div
      class="custom-option d-flex"
      :class="formData.integrationTypeId === '1C' ? 'active' : ''"
      @click="formData.integrationTypeId = '1C'"
    >
      <VRadio
        inline
        class="mt-n4"
        value="1C"
      />
      <div class="w-100">
        <div class="d-flex justify-space-between">
          <h5 class="text-base font-weight-medium">
            1С - остатки
          </h5>
        </div>
        <span class="text-sm">Интегрируйте свой магазин с 1C кликом мыши 😍</span>
      </div>
    </div>
    <div
      class="custom-option d-flex"
      :class="formData.integrationTypeId === 'co' ? 'active' : ''"
      @click="formData.integrationTypeId = 'co'"
    >
      <VRadio
        inline
        class="mt-n4"
        value="co"
      />
      <div class="w-100">
        <div class="d-flex justify-space-between">
          <h5 class="text-base font-weight-medium">
            Прайсы поставщиков
          </h5>
        </div>
        <span class="text-sm">Загружайте прайсы поставщиков любого формата без шаблона</span>
      </div>
    </div>
  </VRadioGroup>
</template>
