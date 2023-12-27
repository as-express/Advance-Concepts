<script setup lang="ts">
interface Props {
  img: string
}

const props = defineProps<Props>()
</script>

<template>
  <VAvatar
    class="mr-3"
    variant="tonal"
    rounded="0"
    size="52"
  >
    <VImg
      width="52"
      height="52"
      :src="props.img"
      style="z-index:0;"
    />
  </VAvatar>
</template>
