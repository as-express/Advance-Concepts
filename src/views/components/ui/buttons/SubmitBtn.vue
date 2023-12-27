<script lang="ts" setup>
interface Props {
  preloader: boolean
  icon?: string
  btnText?: string
  disabled?: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <VBtn
    type="submit"
    variant="flat"
    :disabled="props.preloader || props.disabled"
  >
    <div class="d-flex align-center">
      <div class="mr-2">
        <VProgressCircular
          v-if="props.preloader"
          rounded
          indeterminate
          color="white"
          :width="2"
          size="x-small"
        />
        <VIcon
          v-else
          :icon="props.icon ? props.icon : 'tabler-send'"
          color="white"
        />
      </div>
      <span>{{ props.btnText ? props.btnText : 'Отправить' }}</span>
    </div>
  </VBtn>
</template>
