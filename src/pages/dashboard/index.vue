<script lang="ts" setup>
import DashboardControl from '@/views/dashboard/control/DashboardControl.vue'
import DashboardManager from '@/views/dashboard/manager/DashboardManager.vue'
import DashboardClient from '@/views/dashboard/client/DashboardClient.vue'

const localUserData = localStorage.getItem('userData')
const userData = localUserData ? JSON.parse(localUserData) : null
</script>

<template>
  <div v-if="userData.role === 'SUPERADMIN' || userData.role === 'ADMIN'">
    <DashboardControl />
  </div>
  <div v-else-if="userData.role === 'MANAGER'">
    <DashboardManager />
  </div>
  <div v-else>
    <DashboardClient />
  </div>
</template>

<route lang="yaml">
meta:
  notRequirePermission: true
</route>
