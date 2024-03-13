<script lang="ts" setup>
import TimeAgo from 'javascript-time-ago'
import ru from 'javascript-time-ago/locale/ru'
import formatUtils from '@/plugins/format.utils'

const props = defineProps({
  date: {
    type: [Number, String], // Accepts both string and number types
    required: true,
  },
  disabledTimeAgo: {
    type: Boolean,
    default: true,
    required: false,
  },
})

const { formatDate } = formatUtils()
</script>

<template>
  <div>
    <div>{{ formatDate(props.date) }}</div>
    <div
      v-if="!disabledTimeAgo"
      class="text-disabled"
    >
      {{ timeAgo.format(props.date) }}
    </div>
  </div>
</template>
