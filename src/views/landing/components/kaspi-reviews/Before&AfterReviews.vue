<script lang="ts" setup>
import PerekatiPole from '@/assets/images/testImg/perekati_pole-removebg-preview (1).png'

const review = {
  data: () => ({ review: '30%' }),
}
</script>

<template>
  <div class="text-center mb-16">
    <div class="text-md-h4 text-h5 font-weight-bold">Статистика</div>
  </div>
  <div class="d-flex justify-center align-center mt-20">
    <VCard class="mx-auto" max-width="500" border flat>
      <VListItem class="px-6" height="88">
        <template v-slot:prepend>
          <VAvatar color="surface-light" size="32">🎯</VAvatar>
        </template>

        <template v-slot:title> Отзывы до работы с DEMETRA </template>

        <template v-slot:append>
          <VBtn
            class="text-none"
            color="primary"
            text="Create goal"
            variant="text"
            slim
          ></VBtn>
        </template>
      </VListItem>

      <VDivider />

      <VCardText class="text-medium-emphasis pa-6">
        <div class="d-flex align-center gap-5 mb-4">
          <div class="text-h4 font-weight-black">0%</div>
          <VImg :src="PerekatiPole" class="h-48 w-48"> </VImg>
        </div>

        <VProgressLinear
          bg-color="surface-variant"
          class="mb-6"
          color="primary"
          height="10"
          model-value="2"
          rounded="pill"
        ></VProgressLinear>

        <div>За последние 14 дней</div>
      </VCardText>
    </VCard>

    <VContainer class="w-1/2 h-full">
      <VCard>
        <VCardTitle class="text-overline">
          Отзывы c нами

          <div class="text-green-darken-3 text-h3 font-weight-bold">90%</div>

          <div class="text-h6 text-medium-emphasis font-weight-regular">
            $2,938.00 remaining
          </div>
        </VCardTitle>
        <br />
        <VCardText>
          <VProgressLinear
            color="green-darken-3"
            height="22"
            model-value="90"
            rounded="lg"
          >
          </VProgressLinear>

          <div class="d-flex justify-space-between py-3">
          </div>
        </VCardText>
      </VCard>
    </VContainer>
  </div>
</template>
