<script setup lang="ts">
interface Props {
  rating: number
  reviewCount: number
}

const props = defineProps<Props>()

const currentRating = ref(props.rating)
</script>

<template>
  <div class="d-flex align-center">
    <VRating
      v-model="currentRating"
      size="x-small"
      density="compact"
      readonly
    />
    <div
      v-if="props.reviewCount"
      class="text-caption pt-1 ml-1"
    >
      (отзывы: {{ props.reviewCount }} шт)
    </div>
  </div>
</template>
