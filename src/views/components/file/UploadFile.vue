<script lang="ts" setup>
const fileInput = ref()
</script>

<template>
  <div>
    <VBtn
      class="change-avatar"
      color="primary"
      icon="tabler-camera-up"
      @click="fileInput.click()"
    />
    <VFileInput
      ref="fileInput"
      accept=".xlsx, .csv, .xls"
      label="Выберите файл"
      class="d-none"
    />
  </div>
</template>
