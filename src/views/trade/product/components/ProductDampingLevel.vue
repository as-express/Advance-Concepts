<script setup lang="ts">
import { useI18n } from 'vue-i18n'

interface Props {
  isRare?: boolean
  dampingLevel: string
}

const { t } = useI18n()

const props = defineProps<Props>()

const getText = () => {
  if (props.isRare) {
    return {
      text: t('pages.product.bot.slow'),
      color: 'secondary',
    }
  }

  if (props.dampingLevel === 'high') {
    return {
      text: t('pages.product.bot.high-damping'),
      color: 'error',
    }
  }

  if (props.dampingLevel === 'medium')
    return { text: t('pages.product.bot.medium-damping'), color: 'warning' }

  if (props.dampingLevel === 'low') {
    return {
      text: t('pages.product.bot.low-damping'),
      color: 'info',
    }
  }

  if (props.dampingLevel === 'veryLow') {
    return {
      text: t('pages.product.bot.very-low-damping'),
      color: 'success',
    }
  }

  if (props.dampingLevel === 'none') {
    return {
      text: t('pages.product.bot.no-damping'),
      color: 'success',
    }
  }
}
</script>

<template>
  <div v-if="props.isRare || props.dampingLevel !== 'unknown'" class="text-caption font-weight-semibold"
    :class="`text-${getText().color}`" style="opacity:0.8">
    {{ getText().text }}
  </div>
</template>
