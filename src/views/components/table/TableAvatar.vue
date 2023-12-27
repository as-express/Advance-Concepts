<script lang="ts" setup>
import { CDN_URL } from '@/plugins/consts'

const props = defineProps({
  img: {
    type: String,
    default: null,
    required: false,
  },
  icon: {
    type: String,
    default: 'user',
    required: false,
  },
  rounded: {
    type: String,
    default: 'md',
    required: false,
  },
  size: {
    type: Number,
    default: 42,
    required: false,
  },
  useCdn: {
    type: Boolean,
    default: true,
    required: false,
  },
})
</script>

<template>
  <VAvatar
    :size="props.size"
    class="me-3"
    variant="tonal"
    :rounded="props.rounded"
  >
    <VImg
      v-if="props.img"
      cover
      :src="`${props.useCdn ? CDN_URL : ''}${props.img}`"
    />
    <VIcon
      v-else
      :icon="`tabler-${props.icon}`"
    />
  </VAvatar>
</template>
