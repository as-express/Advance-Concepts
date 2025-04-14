<script lang="ts" setup>
import formatUtils from '@/shared/format.utils'
import { HalykPaymentType } from '@/shared/halyk'

const props = defineProps<Props>()

const { formatNumber } = formatUtils()

interface Props {
  price: number
  provPrice: number
  minusPercentMargin: number
  useMarginDelivery: boolean
  commission?: {
    acquiring: number
    commissionInstallment3: number
    commissionInstallment6: number
    commissionInstallment12: number
    commissionInstallment18: number
    commissionInstallment24: number
    comissionCredit6: number
    comissionCredit12: number
    comissionCredit24: number
    deliveryPriceLocal: number
    deliveryPriceIntercity: number
  }
  deliveryPrice?: number
  paymentType: HalykPaymentType
  installmentOrLoanPeriod: number
}

const marginPercent = ref(0)
const marginMoney = ref(0)

const color = ref('secondary')

const getCommission = (
  paymentType: HalykPaymentType,
  installmentOrLoanPeriod: number,
  commission: {
    acquiring: number
    commissionInstallment3: number
    commissionInstallment6: number
    commissionInstallment12: number
    commissionInstallment18: number
    commissionInstallment24: number
    comissionCredit6: number
    comissionCredit12: number
    comissionCredit24: number
    deliveryPriceLocal: number
    deliveryPriceIntercity: number
  },
): number => {
  if (paymentType === HalykPaymentType.CART) {
    return commission.acquiring
  }

  if (paymentType === HalykPaymentType.LOAN) {
    const loanKey =
      `commissionInstallment${installmentOrLoanPeriod}` as keyof typeof commission

    return commission[loanKey] ?? commission.acquiring
  }

  if (paymentType === HalykPaymentType.CREDIT) {
    const creditKey =
      `comissionCredit${installmentOrLoanPeriod}` as keyof typeof commission
    return commission[creditKey] ?? commission.acquiring
  }

  return commission.acquiring
}

const calc = () => {
  if (props.provPrice > 0 && props.price > 0) {
    let commission = 0
    let provPrice = 0

    const deliveryPrice =
      props.deliveryPrice && props.price > 4000 && props.useMarginDelivery
        ? props.deliveryPrice
        : 0

    provPrice = props.provPrice

    commission = getCommission(
      props.paymentType,
      props.installmentOrLoanPeriod,
      props.commission,
    )

    let money = Math.round(
      props.price -
        provPrice -
        deliveryPrice -
        (props.price * commission) / 100,
    )
    if (props.minusPercentMargin > 0)
      money = money - Math.round((props.price * props.minusPercentMargin) / 100)
    const percent = parseFloat(
      (
        ((props.price - provPrice - deliveryPrice) / props.price) * 100 -
        commission -
        props.minusPercentMargin
      ).toFixed(1),
    )

    marginMoney.value = money
    marginPercent.value = percent
    if (marginMoney.value > 0 && provPrice > 0) color.value = 'success'
    else color.value = 'error'
  } else {
    marginMoney.value = 0
    marginPercent.value = 0
  }
}

watchEffect(calc)
</script>

<template>
  <span
    v-if="
      props.provPrice > 0 &&
      props.price > 0 &&
      (marginMoney || marginMoney === 0)
    "
    :class="`text-${color} text-caption font-weight-semibold text-no-wrap`"
    >{{ formatNumber(marginMoney) }} ({{ marginPercent }}%)</span
  >
  <span v-else>???</span>
</template>
