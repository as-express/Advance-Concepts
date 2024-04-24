<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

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
  let text = t('pages.product.bot.didnt-bypass')

  if (!detour) return { color, text }

  if (checkTime < 60000 && checkTime > 10000) { text = `${getSeconds(checkTime)} ${t('pages.common.sec-before')}` }
  else if (checkTime < 10000) { text = t('pages.product.bot.right-now') }
  else if (checkTime < 3600000 * 3) { text = `${getMinutes(checkTime)} ${t('pages.common.sec-before')}` }
  else {
    text = t('pages.product.bot.long-time')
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
