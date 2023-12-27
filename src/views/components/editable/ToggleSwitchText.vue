<script lang="ts" setup>
interface Props {
  label: string
  value: boolean
}

interface Emits {
  (e: 'update:value', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <div
    class="text-sm cursor-pointer text-no-wrap"
    :class="props.value ? 'text-standart-theme' : 'text-decoration-line-through'"
    @click="emit('update:value', !props.value)"
  >
    {{ props.label }}
  </div>
</template>
