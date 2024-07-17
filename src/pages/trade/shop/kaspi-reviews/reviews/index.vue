<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ReviewsList from '@/views/components/kaspi-reviews/list.vue'
import { MessageStatus } from '@/shared/kaspi-reviews/interfaces'

const route = useRoute()
const type = computed(() => route.params.type)

const currentTab = computed(() => {
  return !type.value || type.value === 'sent' ? 0 : 1
})

const props = defineProps<{
  shopId: number
}>()
</script>

<template>
  <VCard>
    <VTabs v-model="currentTab">
      <VTab
        :color="!type || type === 'sent' ? 'primary' : 'default'"
        :to="{
          name: 'trade-shop-kaspi-reviews-reviews',
          params: { type: 'sent' },
        }"
      >
        Отправленные
      </VTab>
      <VTab
        :color="type === 'queue' ? 'primary' : 'secondary'"
        :to="{
          name: 'trade-shop-kaspi-reviews-reviews',
          params: { type: 'queue' },
        }"
      >
        В очереди
      </VTab>
    </VTabs>

    <ReviewsList
      :shopId="props.shopId"
      :messageStatus="
        type === 'queue' ? MessageStatus.WAITING : MessageStatus.SENT
      "
    />
  </VCard>
</template>
