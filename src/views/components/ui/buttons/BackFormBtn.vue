<script lang="ts" setup>
interface Props {
  backUrl?: object
}
const props = defineProps<Props>()

const route = useRoute()

const url = ref<any>(route.name)

const backUrl = () => {
  if (props.backUrl)
    return props.backUrl

  return {
    name: url.value.toString().replace('-form-id', ''),
  }
}
</script>

<template>
  <VBtn
    variant="tonal"
    color="secondary"
    :to="backUrl()"
  >
    <VIcon
      icon="tabler-chevron-left"
      class="mr-1"
    />
    Назад
  </VBtn>
</template>
