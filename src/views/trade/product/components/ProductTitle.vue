<script setup lang="ts">
interface Props {
  id: string
  name: string
}

const props = defineProps<Props>()
</script>

<template>
  <a
    :href="`https://kaspi.kz/shop/p/p-${props.id}`"
    class="text-subtitle-2 text-primary"
    target="_blank"
  >
    {{ props.name }}
  </a>
</template>
