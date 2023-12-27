<script lang="ts" setup>
const props = defineProps({
  status: {
    type: Boolean,
    required: true,
  },
  variant: {
    type: String,
    default: 'tonal',
    required: false,
  },
  enabledText: {
    type: String,
    default: 'Активен',
    required: false,
  },
  disabledText: {
    type: String,
    default: 'Неактивен',
    required: false,
  },
  disabledColor: {
    type: String,
    default: 'warning',
    required: false,
  },
})
</script>

<template>
  <span
    v-if="props.variant === 'text'"
    :class="`text-${props.status ? `success` : props.disabledColor}`"
  >{{ props.status ? props.enabledText : props.disabledText }}</span>
  <VChip
    v-else
    :variant="props.variant"
    :color="props.status ? `success` : props.disabledColor"
  >
    {{ props.status ? props.enabledText : props.disabledText }}
  </VChip>
</template>
