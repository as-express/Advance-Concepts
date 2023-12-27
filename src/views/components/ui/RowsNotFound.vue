<script lang="ts" setup>
interface Props {
  text?: string
}
const props = defineProps<Props>()
</script>

<template>
  <div
    class="py-8 text-center text-disabled"
  >
    {{ props.text }} 🕵🏻‍♀️
  </div>
</template>
