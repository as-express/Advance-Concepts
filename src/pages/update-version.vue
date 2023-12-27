<script setup lang="ts">
const update = () => {
  localStorage.setItem('updateStep', 'one')
  window.location.href = `/update-version?date=${new Date().getTime()}`
}

onMounted(() => {
  alert()
})
</script>

<template>
  <div class="misc-wrapper">
    <div>
      <div class="text-center mt-12">
        <h2 class="mb-3">
          Вышло обновление DEMETRA 😍
        </h2>
        <p class="mb-2 text-center">
          Необходимо обновить систему<br>
          Просим прощения за временные неудобства, всё делаем для Вас.
        </p>
        <VBtn
          class="mt-4 mb-12"
          variant="outlined"
          color="success"
          @click="update"
        >
          Обновить систему
        </VBtn>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
@use "@core/scss/template/pages/misc.scss";
</style>

<route lang="yaml">
meta:
  layout: blank
  notRequireAuth: true
</route>
