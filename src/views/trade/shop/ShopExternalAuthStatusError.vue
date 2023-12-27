<script lang="ts" setup>
const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'change'): void
}

interface Props {
  authType: string
}
</script>

<template>
  <div
    class="position-absolute w-100 h-100 d-flex flex-column align-center justify-center gap-6"
    style="z-index:1"
  >
    <div class="text-center">
      <h3 class="text-uppercase">
        Неверные данные для авторизации
      </h3>
      <div v-if="props.authType === 'phone'">
        <div class="mt-2">
          Авторизация устарела
        </div>
        <div>Укажите новый SMS код</div>
      </div>
      <div v-else>
        <div class="mt-2">
          Возможно Вы изменили пароль?
        </div>
        <div>Если это так, актуализируйте данные.</div>
      </div>
    </div>
    <div class="d-flex">
      <VBtn
        color="success"
        @click="emit('change')"
      >
        Актуализировать
      </VBtn>
    </div>
  </div>
</template>
