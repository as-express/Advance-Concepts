<script lang="ts" setup>
interface Props {
  date: number
}
const props = defineProps<Props>()

const now = Date.now()
const diff = props.date - now

const res = new Date(diff)
const month = res.getUTCMonth()
const days = res.getUTCDate() - 1
const hours = res.getUTCHours()
const minutes = res.getUTCMinutes()
const seconds = res.getUTCSeconds()

const monthTitles = ['месяц', 'месяца', 'месяцев']
const dayTitles = ['день', 'дня', 'дней']
const hourTitles = ['час', 'часа', 'часов']
const minuteTitles = ['минуту', 'минуты', 'минут']
const secondTitles = ['секунда', 'секунды', 'секунд']

const resolve = (number: number, titles: string[]) => {
  const cases = [2, 0, 1, 1, 1, 2]

  return `${titles[number % 100 > 4 && number % 100 < 20 ? 2 : cases[number % 10 < 5 ? number % 10 : 5]]}`
}
</script>

<template>
  <div
    v-if="diff >= 0"
    class="d-flex gap-1"
  >
    <span>через</span>
    <span v-if="month">{{ month }} {{ resolve(month, monthTitles) }}</span>
    <span v-if="!month && days">{{ days }} {{ resolve(days, dayTitles) }}</span>
    <span
      v-if="!days && hours"
      class="text-warning"
    >{{ hours }} {{ resolve(hours, hourTitles) }}</span>
    <span
      v-if="!days && !hours && minutes"
      class="text-error"
    >{{ minutes }} {{ resolve(minutes, minuteTitles) }}</span>
    <span
      v-if="!days && !hours && !minutes"
      class="text-error"
    >{{ seconds }} {{ resolve(seconds, secondTitles) }}</span>
  </div>
  <div
    v-else
    class="text-error"
  >
    истек
  </div>
</template>
