<script lang="ts" setup>
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import formatUtils from '@/plugins/format.utils'

const props = defineProps<Props>()

const { formatNumber } = formatUtils()

interface Props {
  productId: string
  name: string
  thumbnailUrl: string
  totalSum?: number
  total: number
  totalText: string
}
</script>

<template>
  <div
    class="d-flex align-start"
  >
    <TableAvatar
      :use-cdn="false"
      :img="props.thumbnailUrl"
      rounded="sm"
    />
    <div class="text-sm">
      <div>
        <a
          class="text-link"
          target="_blank"
          :href="`https://kaspi.kz/shop/p/p-${props.productId}`"
          :title="props.name"
        >{{ props.name }}</a>
      </div>
      <div class="mt-1">
        {{ props.totalText }}: {{ props.total }} шт <span v-if="props.totalSum">/ {{ formatNumber(props.totalSum) }} ₸</span>
      </div>
    </div>
  </div>
</template>
