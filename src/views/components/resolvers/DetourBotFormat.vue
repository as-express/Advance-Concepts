<script lang="ts" setup>
interface Props {
  detour?: number | null
}
const props = defineProps<Props>()

const getMinutes = (time: number) => Math.round(time / 1000 / 60)
const getSeconds = (time: number) => Math.round(time / 1000)

const resolveDetour = (detour: number) => {
  const currentTime = Date.now()
  const checkTime = currentTime - detour

  let color = 'error'
  let text = 'Не обходил'

  if (!detour)
    return { color, text }

  if (checkTime < 60000 && checkTime > 10000) { text = `${getSeconds(checkTime)} сек. назад` }
  else if (checkTime < 10000) { text = 'Только что' }
  else if (checkTime < 3600000 * 3) { text = `${getMinutes(checkTime)} мин. назад` }
  else {
    text = 'Давно'
    color = 'secondary'
  }

  if (checkTime < 900000)
    color = 'success'
  else if (checkTime > 900000 && checkTime < 1800000)
    color = 'warning'

  return { color, text }
}
</script>

<template>
  <div :class="`text-${resolveDetour(props.detour).color}`">
    {{ resolveDetour(props.detour).text }}
  </div>
</template>
