<script lang="ts" setup>
import formatUtils from '@/plugins/format.utils'

const props = defineProps<Props>()

const { formatNumber } = formatUtils()

interface Props {
  commission: number
  commissionPromo: number
  productWeight: number | null
  promo?: boolean
  deliveryPrice: number | null
}
</script>

<template>
  <div
    class="d-flex gap-5 justify-end"
  >
    <div class="d-flex align-center">
      <VAvatar
        color="secondary"
        class="mr-2"
        variant="tonal"
        size="18"
        rounded
      >
        <VIcon
          icon="tabler-weight"
          size="12"
        />
      </VAvatar>
      <div>
        <span class="font-weight-semibold text-sm-body-2">{{ props.productWeight === null || props.productWeight === undefined ? '?' : props.productWeight }}</span>
      </div>
    </div>
    <div class="d-flex align-center">
      <VAvatar
        :color="props.promo ? 'warning' : 'info'"
        class="mr-2"
        variant="tonal"
        size="18"
        rounded
      >
        <VIcon
          icon="tabler-percentage"
          size="12"
        />
      </VAvatar>
      <div>
        <div class="text-sm-body-2">
          <span
            class="font-weight-semibold"
            :class="`text-${!props.promo ? 'info' : 'disabled'}`"
          >{{ props.promo ? props.commissionPromo : props.commission }}</span>
          <span class="pr-1 pl-1">/</span>
          <span
            class="font-weight-semibold"
            :class="`text-${props.promo ? 'warning' : 'disabled'}`"
          >{{ props.commissionPromo ? props.commissionPromo : '?' }}</span>
        </div>
      </div>
    </div>
    <div class="d-flex align-center">
      <VAvatar
        color="success"
        class="mr-2"
        variant="tonal"
        size="18"
        rounded
      >
        <VIcon
          icon="tabler-truck-delivery"
          size="12"
        />
      </VAvatar>
      <div>
        <span class="font-weight-semibold text-sm-body-2">{{ props.deliveryPrice ? `${formatNumber(props.deliveryPrice)} ₸` : '?' }}</span>
      </div>
    </div>
  </div>
</template>
