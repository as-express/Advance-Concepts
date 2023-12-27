<script>
import FinanceTotalWidget from '../../../views/control/dashboard/FinanceTotalWidget.vue'
import RecentTransactions from '../../../views/control/dashboard/RecentTransactions.vue'
import PartnerTotal from '../../../views/control/dashboard/PartnerTotal.vue'
import WidgetPositionStat from '../../../views/dashboard/widgets/WidgetPositionStat.vue'

export default {
  components: { WidgetPositionStat, PartnerTotal, RecentTransactions, FinanceTotalWidget },
}
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="12"
    >
      <PartnerTotal />
    </VCol>
    <VCol
      cols="12"
      md="7"
    >
      <FinanceTotalWidget />
    </VCol>
    <VCol
      cols="12"
      md="5"
    >
      <RecentTransactions />
    </VCol>
    <VCol
      cols="12"
      md="4"
    />
    <VCol
      cols="12"
      md="4"
    />
  </VRow>
</template>
