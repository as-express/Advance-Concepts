<script lang="ts" setup>
import formatUtils from '@/plugins/format.utils'
import type { FinanceItemDto } from '@/views/finance/consts'

interface Props {
  item: FinanceItemDto
  viewBalance: boolean
}
const props = defineProps<Props>()

const { formatNumber } = formatUtils()
</script>

<template>
  <VResponsive
    max-width="100"
    class="overflow-hidden"
  >
    <div class="d-flex flex-column align-center">
      <div class="text-sm text-no-wrap">
        {{ props.item.name }}
      </div>
      <VAvatar
        :color="props.item.color"
        size="42"
        class="mt-2 mb-2 cursor-pointer"
      >
        <VIcon
          size="24"
          :icon="props.item.icon"
        />
      </VAvatar>

      <div
        v-if="props.item.balance"
        class="d-flex flex-column"
      >
        <span class="text-sm font-weight-medium">{{ formatNumber(props.item.balance) }} ₸</span>
      </div>
      <div v-else-if="props.viewBalance">
        <span class="text-sm font-weight-medium">0 ₸</span>
      </div>
      <div v-else>
        <span class="text-sm font-weight-medium">&nbsp;</span>
      </div>
    </div>
  </VResponsive>
</template>
