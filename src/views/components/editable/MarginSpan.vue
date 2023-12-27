<script lang="ts" setup>
import formatUtils from '@/plugins/format.utils'

const props = defineProps<Props>()

const { formatNumber } = formatUtils()

interface Props {
  price: number
  provPrice: number
  minusPercentMargin: number
  useMarginDelivery: boolean
  commission?: number
  deliveryPrice?: number
}

const marginPercent = ref(0)
const marginMoney = ref(0)

const color = ref('secondary')

const calc = () => {
  if (props.provPrice > 0 && props.price > 0) {
    let commission = 0
    let provPrice = 0
    const deliveryPrice = props.deliveryPrice && props.price > 5000 && props.useMarginDelivery ? props.deliveryPrice : 0

    provPrice = props.provPrice
    if (props.commission)
      commission = props.commission
    let money = Math.round(props.price - provPrice - deliveryPrice - ((props.price * commission) / 100))
    if (props.minusPercentMargin > 0)
      money = money - Math.round(((props.price * props.minusPercentMargin) / 100))
    const percent = parseFloat((((props.price - provPrice - deliveryPrice) / props.price) * 100 - commission - props.minusPercentMargin).toFixed(1))

    marginMoney.value = money
    marginPercent.value = percent
    if (marginMoney.value > 0 && provPrice > 0)
      color.value = 'success'
    else
      color.value = 'error'
  }
  else {
    marginMoney.value = 0
    marginPercent.value = 0
  }
}

watchEffect(calc)
</script>

<template>
  <span
    v-if="props.provPrice > 0 && props.price > 0 && (marginMoney || marginMoney === 0)"
    :class="`text-${color} text-caption font-weight-semibold text-no-wrap`"
  >{{ formatNumber(marginMoney) }} ({{ marginPercent }}%)</span>
  <span v-else>???</span>
</template>
