<script setup lang="ts">
import UserBioPanel from '@/views/account/profile/UserBioPanel.vue'
import UserTabOverview from '@/views/account/profile/UserTabOverview.vue'
import UserTabSecurity from '@/views/account/profile/UserTabSecurity.vue'
import ManagerPlan from '@/views/account/profile/plan/ManagerPlan.vue'
import { getUserData } from '@/app/router/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const userData = ref(getUserData())
const userTab = ref(null)

const tabs = [
  { icon: 'tabler-lock', title: t('pages.profile.security') },
  // { icon: 'tabler-bell', title: 'Уведомления' },
]

const partnerTabs = [
  { icon: 'tabler-user-check', title: t('pages.profile.partner-program') },
  { icon: 'tabler-lock', title: t('pages.profile.security') },

  // { icon: 'tabler-bell', title: 'Уведомления' },
]

const getTabsByRole = (role: string) => {
  if (role === 'PARTNER' || role === 'EMPLOYEE') return partnerTabs

  return tabs
}
</script>

<template>
  <VRow v-if="userData">
    <VCol cols="12" md="5" lg="4">
      <UserBioPanel :user-data="userData" />
    </VCol>

    <VCol cols="12" md="7" lg="8">
      <VTabs v-model="userTab">
        <VTab v-for="tab in getTabsByRole(userData.role)" :key="tab.icon">
          <VIcon :size="18" :icon="tab.icon" class="me-1" />
          <span>{{ tab.title }}</span>
        </VTab>
      </VTabs>

      <VWindow
        v-model="userTab"
        class="mt-6 disable-tab-transition"
        :touch="false"
      >
        <VWindowItem
          v-if="userData.role === 'PARTNER' || userData.role === 'EMPLOYEE'"
        >
          <UserTabOverview
            :referal-percent="userData.referalPercent"
            :role="userData.role"
            :user-id="userData.id"
          />
        </VWindowItem>
        {{ $t('') }}
        <VWindowItem>
          <UserTabSecurity />
        </VWindowItem>
      </VWindow>
    </VCol>

    <VCol v-if="userData.role === 'MANAGER'" cols="12">
      <ManagerPlan :user-id="userData.id" :role="userData.role" />
    </VCol>
  </VRow>
</template>

<route lang="yaml">
meta:
  notRequirePermission: true
</route>
