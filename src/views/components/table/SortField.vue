<script setup lang="ts">
interface Props {
  label: string
  field: string
  sortBy: string
  desc: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'sorted', field: string, sortDesc: boolean): void
}

const sorted = () => {
  emit('sorted', props.field, !props.desc)
}
</script>

<template>
  <div
    class="cursor-pointer text-primary d-flex align-center"
    @click="sorted"
  >
    <VIcon
      v-if="props.sortBy === props.field"
      :icon="props.desc ? 'tabler-arrow-down' : 'tabler-arrow-up'"
    />
    <span>{{ props.label }}</span>
  </div>
</template>
