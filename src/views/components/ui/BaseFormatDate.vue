<script setup lang="ts">
import { format } from 'date-fns'
import ruLocale from 'date-fns/locale/ru'

defineProps<{
  date: string
}>()

const formatDate = (date: Date): string => {
  return format(date, 'd MMMM yyyy, HH:mm', {
    locale: ruLocale,
  })
}
</script>

<template>
  <div>{{ formatDate(date) }}</div>
</template>
