<script lang="ts" setup>
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const props = defineProps({
  allowedPreOrder: {
    type: Boolean,
    required: true,
  },
  delivery: {
    type: Boolean,
    required: true,
  },
  kaspiDelivery: {
    type: Boolean,
    required: true,
  },
  created: {
    type: Number,
    required: true,
  },
  status: {
    type: Boolean,
    required: true,
  },
})
</script>

<template>

</template>
