<script lang="ts" setup>
interface Props {
  preloader: boolean
  icon?: string
  iconSize?: number
  btnText?: string
  disabled?: boolean
  noText?: boolean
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
          :size="iconSize || 16"
          :icon="props.icon ? props.icon : 'tabler-send'"
          color="white"
        />
      </div>
      <span v-if="!noText">{{ props.btnText ? props.btnText : 'Отправить' }}</span>
    </div>
  </VBtn>
</template>
