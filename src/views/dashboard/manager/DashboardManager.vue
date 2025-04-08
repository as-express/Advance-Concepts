<script lang="ts" setup>
import DashboardDemetra from '@/views/dashboard/control/DashboardDemetra.vue'
import DashboardManagerStat from '@/views/dashboard/control/DashboardManagerStat.vue'
import DashboardFarmStats from '@/views/dashboard/control/DashboardFarmStats.vue'
import DashboardKaspiBot from '@/views/dashboard/control/DashboardKaspiBot.vue'
import DashboardFinance from '@/views/dashboard/control/DashboardFinance.vue'
import DashboardProductAnalytics from '@/views/dashboard/control/DashboardProductAnalytics.vue'
import DashboardMyStats from '@/views/dashboard/manager/DashboardMyStats.vue'
import DashBoardTurnoverGraph from '@/views/dashboard/control/DashBoardTurnoverGraph.vue'
import DashboardRefill from '@/views/dashboard/control/DashboardRefill.vue'
import DashboardHealth from '@/views/dashboard/control/DashboardHealth.vue'
</script>

<template>
  <VRow>
    <VCol cols="12" md="12">
      <DashBoardTurnoverGraph />
    </VCol>
    <VCol cols="12" md="12">
      <DashboardFarmStats />
    </VCol>
    <VCol cols="12" md="6">
      <VRow>
        <VCol cols="12" md="12">
          <DashboardDemetra />
        </VCol>
        <VCol cols="12" md="12">
          <DashboardHealth />
        </VCol>
        <VCol
          cols="12"
          md="12"
        >
          <DashboardRefill />
        </VCol>
      </VRow>
    </VCol>
    <VCol cols="12" md="6">
      <VRow>
        <VCol cols="12" md="12">
          <DashboardManagerStat />
        </VCol>
        <VCol cols="12" md="12">
          <DashboardKaspiBot />
        </VCol>
        <VCol cols="12" md="12">
          <DashboardProductAnalytics />
        </VCol>
      </VRow>
    </VCol>
  </VRow>
</template>
