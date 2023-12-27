<script lang="ts" setup>
interface Props {
  phone: string
}
const props = defineProps<Props>()
</script>

<template>
  <a :href="`tel:${props.phone}`">{{ props.phone }}</a>
</template>
