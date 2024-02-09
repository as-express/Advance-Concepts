<script lang="ts" setup>
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

interface Props {
  product: {
    id: string
    previewImages: Array<{ medium: string }>,
    title: string
  }
  selectedId: string
  preloader: boolean
}
const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Emit {
  (e: 'select', value: string): void
}

const select = () => {
  emit('select', props.product.id)
}
</script>

<template>
  <VCard class="border d-flex flex-column text-sm align-center text-center px-3 py-4 gap-2 justify-space-between">
    <VAvatar
      size="90"
      rounded="0"
    >
      <VImg
        v-if="props.product.previewImages"
        content=""
        :src="props.product.previewImages[0].medium"
      />
    </VAvatar>
    <span class="text-secondary">{{ props.product.id }}</span>
    <a
      :href="`https://kaspi.kz/shop/p/p-${props.product.id}`"
      target="_blank"
      class="text-link"
    >{{ props.product.title }}</a>
    <VSpacer />
    <VBtn
      v-if="!props.preloader || props.selectedId !== props.product.id"
      :disabled="props.preloader"
      size="small"
      color="success"
      variant="outlined"
      @click="select"
    >
      Выбрать
    </VBtn>
    <PreloaderCircular v-if="props.preloader && props.selectedId === props.product.id" />
  </VCard>
</template>
