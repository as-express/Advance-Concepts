<script setup lang="ts">
import UserBioPanel from '@/views/account/profile/UserBioPanel.vue'
import UserTabOverview from '@/views/account/profile/UserTabOverview.vue'
import UserTabSecurity from '@/views/account/profile/UserTabSecurity.vue'
import ManagerPlan from '@/views/account/profile/plan/ManagerPlan.vue'
import { getUserData } from '@/app/router/utils'
import { useI18n } from 'vue-i18n'
import senderRequest, { RequestResult } from '@/shared/request'
import { ref, onMounted, computed } from 'vue'

const { t } = useI18n()

const userData = ref(getUserData())
const userTab = ref(null)
const isPreloader = ref(false)
const { sendGet } = senderRequest()
const selectedManagerId = ref(null)

const tabs = [
  { icon: 'tabler-lock', title: t('pages.profile.security') },
  // { icon: 'tabler-bell', title: 'Уведомления' },
]

const partnerTabs = [
  { icon: 'tabler-user-check', title: t('pages.profile.partner-program') },
  { icon: 'tabler-lock', title: t('pages.profile.security') },
  // { icon: 'tabler-bell', title: 'Уведомления' },
]

const managerList = ref([])
const fetchList = async () => {
  if (!['MANAGER', 'ADMIN', 'SUPERADMIN'].includes(userData.value.role)) return

  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('/control/user/manager/get-list', {})
  )

  if (requestStatus) {
    managerList.value = data.list

    if (managerList.value.length > 0) {
      selectedManagerId.value = managerList.value[0].id
    }
  }

  isPreloader.value = false
}

onMounted(fetchList)

const getTabsByRole = (role: string) => {
  if (role === 'PARTNER' || role === 'EMPLOYEE') return partnerTabs

  return tabs
}

const currentManagerId = computed(() => selectedManagerId.value)
</script>

<template>
  <VRow v-if="userData">
    <VCol cols="12" md="5" lg="4" key="user-bio-panel">
      <UserBioPanel :user-data="userData" />
    </VCol>

    <VCol cols="12" md="7" lg="8" key="user-tabs-col">
      <VTabs v-model="userTab">
        <VTab v-for="tab in getTabsByRole(userData.role)" :key="tab.icon">
          <VIcon :size="18" :icon="tab.icon" class="me-1" />
          <span>{{ tab.title }}</span>
        </VTab>
      </VTabs>

      <div class="mt-6">
        <UserTabOverview
          v-if="
            userData.role === 'PARTNER' ||
            (userData.role === 'EMPLOYEE' && userTab === null)
          "
          :referal-percent="userData.referalPercent"
          :role="userData.role"
          :user-id="userData.id"
          key="overview-tab"
        />
        <UserTabSecurity v-if="userTab !== null" key="security-tab" />
      </div>
    </VCol>
    <VCol
      v-if="['MANAGER', 'ADMIN', 'SUPERADMIN'].includes(userData.role)"
      cols="12"
      key="manager-col"
    >
      <template
        v-if="$can('ManagerPlanForm', 'ManagerPlan') && managerList.length > 0"
      >
        <VCard>
          <VTabs v-model="selectedManagerId">
            <VTab v-for="tab in managerList" :key="tab.id" :value="tab.id">
              <span>{{ tab.name }}</span>
            </VTab>
          </VTabs>

          <div class="mt-4">
            <ManagerPlan
              v-for="manager in managerList"
              :key="manager.id"
              :user-id="manager.id"
              :role="userData.role"
              v-show="currentManagerId === manager.id"
            />
          </div>
        </VCard>
      </template>

      <ManagerPlan
        v-else-if="
          !$can('ManagerPlanForm', 'ManagerPlan') && userData.role === 'MANAGER'
        "
        :user-id="userData.id"
        :role="userData.role"
        key="single-manager-plan"
      />
    </VCol>
  </VRow>
</template>

<route lang="yaml">
meta:
  notRequirePermission: true
</route>
