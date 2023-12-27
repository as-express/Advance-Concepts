<script setup lang="ts">
interface Props {
  isRare?: boolean
  dampingLevel: string
}

const props = defineProps<Props>()

const getText = () => {
  if (props.isRare) {
    return {
      text: 'Бот обходит реже. Не указана или достигнута мин. цена',
      color: 'secondary',
    }
  }

  if (props.dampingLevel === 'high') {
    return {
      text: 'Жесткий демпинг',
      color: 'error',
    }
  }

  if (props.dampingLevel === 'medium')
    return { text: 'Средний демпинг', color: 'warning' }

  if (props.dampingLevel === 'low') {
    return {
      text: 'Редкий демпинг',
      color: 'info',
    }
  }

  if (props.dampingLevel === 'veryLow') {
    return {
      text: 'Демпинга почти нет',
      color: 'success',
    }
  }

  if (props.dampingLevel === 'none') {
    return {
      text: 'Демпинг отсутствует',
      color: 'success',
    }
  }
}
</script>

<template>
  <div
    v-if="props.isRare || props.dampingLevel !== 'unknown'"
    class="text-caption font-weight-semibold"
    :class="`text-${getText().color}`"
    style="opacity:0.8"
  >
    {{ getText().text }}
  </div>
</template>
