<script lang="ts" setup>
import DashboardDemetra from '@/views/dashboard/control/DashboardDemetra.vue'
import DashboardManagerStat from '@/views/dashboard/control/DashboardManagerStat.vue'
import DashboardHealth from '@/views/dashboard/control/DashboardHealth.vue'
import DashboardKaspiBot from '@/views/dashboard/control/DashboardKaspiBot.vue'
import DashboardProductAnalytics from '@/views/dashboard/control/DashboardProductAnalytics.vue'
import DashboardRefill from '@/views/dashboard/control/DashboardRefill.vue'
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="6"
    >
      <VRow>
        <VCol
          cols="12"
          md="12"
        >
          <DashboardDemetra />
        </VCol>
        <VCol
          cols="12"
          md="12"
        >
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
    <VCol
      cols="12"
      md="6"
    >
      <VRow>
        <VCol
          cols="12"
          md="12"
        >
          <DashboardManagerStat />
        </VCol>
        <VCol
          cols="12"
          md="12"
        >
          <DashboardKaspiBot />
        </VCol>
        <VCol
          cols="12"
          md="12"
        >
          <DashboardProductAnalytics />
        </VCol>
      </VRow>
    </VCol>
  </VRow>
</template>
