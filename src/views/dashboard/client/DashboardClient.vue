<script lang="ts" setup>
import DashboardCompany from '@/views/dashboard/DashboardCompany.vue'
import DashboardHelp from '@/views/dashboard/DashboardHelp.vue'
import WidgetPositionStat from '@/views/dashboard/widgets/WidgetPositionStat.vue'
import WidgetOrderStat from '@/views/dashboard/widgets/WidgetOrderStat.vue'
import DashboardNews from '@/views/dashboard/DashboardNews.vue'
import DashboardSuggestions from '@/views/dashboard/DashboardSuggestions.vue'
</script>

<template>
  <VRow>
    <VCol cols="12" md="6">
      <VRow>
        <VCol cols="12" md="12">
          <DashboardCompany />
        </VCol>
        <!-- <VCol cols="12" md="12">
          <WidgetPositionStat />
        </VCol> -->
      </VRow>
    </VCol>
    <VCol cols="12" md="6">
      <VRow>
        <VCol cols="12" md="12">
          <DashboardHelp />
        </VCol>
        <VCol cols="12" md="12">
          <!-- <WidgetOrderStat /> -->
          <DashboardSuggestions />
        </VCol>
        <VCol cols="12" md="12">
          <!-- <DashboardNews /> -->
        </VCol>
      </VRow>
    </VCol>
  </VRow>
</template>
