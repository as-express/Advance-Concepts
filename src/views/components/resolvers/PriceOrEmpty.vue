<script setup lang="ts">
import formatUtils from '@/plugins/format.utils'

const props = defineProps({
  price: {
    type: Number,
    required: false,
  },
  symbol: String,
  emptyText: String,
})

const { formatNumber } = formatUtils()
</script>

<template>
  <div v-if="props.price">
    <span>{{ formatNumber(props.price) }}</span> <span v-if="props.symbol">{{ props.symbol }}</span>
  </div>
  <div
    v-else
    class="text-disabled"
  >
    {{ props.emptyText }}
  </div>
</template>
