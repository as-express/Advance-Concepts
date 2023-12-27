<script lang="ts" setup>
const route = useRoute()

const url = ref<any>(route.name)

const backUrl = () => {
  const currentUrl = url.value.toString()

  return currentUrl.replace('-form-id', '').replace('-dossier-id', '')
}
</script>

<template>
  <div class="d-flex justify-center pa-8">
    <div
      class="d-inline-block pa-8 border border-error text-center"
      style="opacity:0.8;"
    >
      <VIcon
        icon="tabler-alert-triangle"
        size="70"
        color="error"
      />
      <h2 class="pb-2 mt-1 text-error">
        Запись не найдена или удалена
      </h2>
      <VBtn
        variant="tonal"
        class="mt-4"
        prepend-icon="tabler-arrow-left"
        :to="{ name: backUrl() }"
      >
        Вернуться назад
      </VBtn>
    </div>
  </div>
</template>
