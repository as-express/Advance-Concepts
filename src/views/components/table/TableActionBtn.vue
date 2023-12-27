<script lang="ts" setup>
const props = defineProps({
  isPreloader: {
    type: Boolean,
    required: true,
  },
})
</script>

<template>
  <VBtn
    icon
    size="x-small"
    color="default"
    variant="text"
  >
    <VIcon
      v-if="!props.isPreloader"
      size="20"
      icon="tabler-trash"
    />
    <VProgressCircular
      v-else
      rounded
      indeterminate
      color="white"
      :width="2"
      size="x-small"
    />
  </VBtn>
</template>
