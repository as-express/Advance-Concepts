<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue'
import senderRequest from '@/shared/request'
import type { RequestResult } from '@/shared/request'
import FormManagerPlanDialog from '@/views/components/manager/FormPlanDialog.vue'
import { getUserData } from '@/app/router/utils'
import formatUtils from '@/shared/format.utils'

const props = defineProps<{
  userId: number
  role: string
}>()

const { sendGet } = senderRequest()
const selectedManagerId = ref(props.userId)
const managerPlanData = ref<any | null>(null)
const loading = ref(false)
const selectedPlan = ref<any | null>(null)
const now = new Date()
const nowTime = now.getTime()
const formManagerPlanDialog = ref<InstanceType<
  typeof FormManagerPlanDialog
> | null>(null)

const userData = ref(getUserData())

const getBarHeight = (total: number, plan: number) => {
  if (plan === 0) return '0%'
  return `${Math.min((total / plan) * 100, 100)}%`
}

const getBarColor = (total: number, plan: number) => {
  const percentage = calculatePercentage(total, plan)
  if (percentage >= 100) return '#4caf50'
  if (percentage >= 80) return '#2196f3'
  return '#fb8c00'
}

const getManagerStats = async () => {
  loading.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendGet(`control/user/manager/${selectedManagerId.value}/plan`, {})
  )
  if (requestStatus) {
    managerPlanData.value = data
    if (data && data.plans.length > 0) {
      selectedPlan.value = data.plans[0]
    }
  }
  loading.value = false
}

const formatDateShort = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

const calculatePercentage = (total: number, plan: number) => {
  if (plan === 0) return 0
  return Math.round(Math.min((total / plan) * 100, 100))
}

const isCurrentWeek = (week: any) => {
  const startDate = new Date(week.startDate).getTime()
  const endDate = new Date(week.endDate).getTime()
  return nowTime >= startDate && nowTime < endDate
}

const isFutureWeek = (week: any) => {
  return new Date(week.startDate).getTime() > nowTime
}

const monthNewPlan = computed(
  () =>
    selectedPlan.value?.weekPlans.reduce(
      (sum: number, week: { newPaymentPlan: number }) =>
        sum + week.newPaymentPlan,
      0,
    ) || 0,
)

const monthNewActual = computed(
  () =>
    selectedPlan.value?.weekPlans.reduce(
      (sum: number, week: { newPaymentsTotal: number }) =>
        sum + week.newPaymentsTotal,
      0,
    ) || 0,
)

const monthOldPlan = computed(
  () =>
    selectedPlan.value?.weekPlans.reduce(
      (sum: number, week: { oldPaymentsPlan: number }) =>
        sum + week.oldPaymentsPlan,
      0,
    ) || 0,
)

const monthOldActual = computed(
  () =>
    selectedPlan.value?.weekPlans.reduce(
      (sum: number, week: { oldPaymentsTotal: number }) =>
        sum + week.oldPaymentsTotal,
      0,
    ) || 0,
)

const calculatePercentageWithOver = (total: number, plan: number) => {
  if (plan === 0) return '0'
  const percentage = (total / plan) * 100
  return Math.round(percentage)
}

const calculateOver = (total: number, plan: number) => {
  if (plan === 0) return 0
  return Math.max(Math.round((total / plan) * 100 - 100), 0)
}

const { formatDecimalNumber } = formatUtils()

const getProgressEmoji = (total: number, plan: number) => {
  const percentage = calculatePercentage(total, plan)
  if (plan === 0) return ''
  if (percentage < 80) return '🏃'
  if (percentage >= 100) return '🏆'
  return '👍'
}

const openFormDialog = () => {
  if (formManagerPlanDialog.value) {
    formManagerPlanDialog.value.openHistoryDialog()
  }
}
const closeFormDialog = () => {
  if (formManagerPlanDialog.value) {
    formManagerPlanDialog.value.closeHistoryDialog()
  }
}

onMounted(() => {
  getManagerStats()
})
</script>

<template>
  <VRow>
    <VCol cols="12">
      <VCard v-if="managerPlanData && managerPlanData.plans.length > 0">
        <VCardTitle
          v-if="
            $can('ManagerPlanForm', 'ManagerPlan') &&
            userData.role === 'MANAGER'
          "
        >
          <VBtn @click="openFormDialog" color="light-primary" size="small">
            Добавить план продаж</VBtn
          >
        </VCardTitle>
        <VCardTitle>
          <div class="d-flex gap-4 align-center">
            <div>
              План по менеджеру:
              <strong>{{ managerPlanData.managerName }}</strong>
            </div>
          </div>
        </VCardTitle>

        <div>
          <VCardText class="d-flex flex-wrap gap-2">
            <VBtn
              v-for="plan in managerPlanData.plans"
              size="small"
              variant="tonal"
              :color="
                selectedPlan.month === plan.month ? `primary` : `secondary`
              "
              @click="selectedPlan = plan"
            >
              {{
                new Date(plan.year, plan.month - 1).toLocaleString('ru-RU', {
                  month: 'short',
                })
              }}
              {{ plan.year }}
            </VBtn>
          </VCardText>
        </div>

        <VCardText v-if="selectedPlan">
          <div class="month-stats mb-6">
            <div class="stats-row">
              <div class="stat-item">
                <span class="stat-label">Новые (план):</span>
                <span class="stat-value">{{ formatDecimalNumber(monthNewPlan) }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Новые (факт):</span>
                <span class="stat-value text-success">{{
                  formatDecimalNumber(monthNewActual)
                }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Старые (план):</span>
                <span class="stat-value">{{ formatDecimalNumber(monthOldPlan) }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Старые (факт):</span>
                <span class="stat-value text-success">{{
                  formatDecimalNumber(monthOldActual)
                }}</span>
              </div>
            </div>
          </div>

          <h3 class="mb-4">
            {{
              new Date(
                selectedPlan.year,
                selectedPlan.month - 1,
              ).toLocaleString('ru-RU', {
                month: 'long',
                year: 'numeric',
              })
            }}
          </h3>

          <div class="weeks-container horizontal-layout">
            <VCard
              v-for="week in selectedPlan.weekPlans.sort(
                (a, b) => a.weekNumber - b.weekNumber,
              )"
              :key="week.id"
              class="week-card pa-2 mx-1"
              :class="{
                'current-week': isCurrentWeek(week),
                'future-week': isFutureWeek(week),
              }"
            >
              <VCardText class="progress-container">
                <div class="progress-column">
                  <VTooltip
                    location="top"
                    transition="scale-transition"
                    attached
                  >
                    <template #activator="{ props }">
                      <div
                        class="progress-wrapper bg-light-secondary"
                        v-bind="props"
                      >
                        <div
                          class="progress-bar"
                          :style="{
                            height: getBarHeight(
                              week.newPaymentsTotal,
                              week.newPaymentPlan,
                            ),
                            backgroundColor: getBarColor(
                              week.newPaymentsTotal,
                              week.newPaymentPlan,
                            ),
                          }"
                        >
                          <div class="progress-percent">
                            {{
                              calculatePercentageWithOver(
                                week.newPaymentsTotal,
                                week.newPaymentPlan,
                              )
                            }}%
                          </div>
                        </div>
                        <div class="progress-emoji">
                          {{
                            getProgressEmoji(
                              week.newPaymentsTotal,
                              week.newPaymentPlan,
                            )
                          }}
                        </div>
                      </div>
                    </template>
                    <span>План: {{ formatDecimalNumber(week.newPaymentPlan) }}</span
                    ><br />
                    <span>Факт: {{ formatDecimalNumber(week.newPaymentsTotal) }}</span
                    ><br />
                    <span
                      v-if="
                        calculateOver(
                          week.newPaymentsTotal,
                          week.newPaymentPlan,
                        ) > 0
                      "
                      class="text-success"
                    >
                      +{{
                        calculateOver(
                          week.newPaymentsTotal,
                          week.newPaymentPlan,
                        )
                      }}%
                    </span>
                  </VTooltip>
                  <div class="progress-title">Новые</div>
                </div>

                <div class="progress-column">
                  <VTooltip
                    location="top"
                    transition="scale-transition"
                    attached
                  >
                    <template #activator="{ props }">
                      <div
                        class="progress-wrapper bg-light-secondary"
                        v-bind="props"
                      >
                        <div
                          class="progress-bar"
                          :style="{
                            height: getBarHeight(
                              week.oldPaymentsTotal,
                              week.oldPaymentsPlan,
                            ),
                            backgroundColor: getBarColor(
                              week.oldPaymentsTotal,
                              week.oldPaymentsPlan,
                            ),
                          }"
                        >
                          <div class="progress-percent">
                            {{
                              calculatePercentageWithOver(
                                week.oldPaymentsTotal,
                                week.oldPaymentsPlan,
                              )
                            }}%
                          </div>
                        </div>
                        <div class="progress-emoji">
                          {{
                            getProgressEmoji(
                              week.oldPaymentsTotal,
                              week.oldPaymentsPlan,
                            )
                          }}
                        </div>
                      </div>
                    </template>
                    <span>План: {{ formatDecimalNumber(week.oldPaymentsPlan) }}</span
                    ><br />
                    <span>Факт: {{ formatDecimalNumber(week.oldPaymentsTotal) }}</span
                    ><br />
                    <span
                      v-if="
                        calculateOver(
                          week.oldPaymentsTotal,
                          week.oldPaymentsPlan,
                        ) > 0
                      "
                      class="text-success"
                    >
                      +{{
                        calculateOver(
                          week.oldPaymentsTotal,
                          week.oldPaymentsPlan,
                        )
                      }}%
                    </span>
                  </VTooltip>
                  <div class="progress-title">Старые</div>
                </div>
              </VCardText>

              <VCardTitle class="week-footer text-center">
                <div class="week-number">Неделя {{ week.weekNumber }}</div>
                <div class="date-range">
                  {{ formatDateShort(week.startDate) }} –
                  {{ formatDateShort(week.endDate) }}
                </div>
                <div class="status-chips">
                  <VChip
                    v-if="isCurrentWeek(week)"
                    color="primary"
                    class="chip-small"
                    size="x-small"
                  >
                    Текущая
                  </VChip>
                  <VChip
                    v-if="isFutureWeek(week)"
                    color="grey-lighten-2"
                    class="chip-small"
                    size="x-small"
                  >
                    Будущая
                  </VChip>
                </div>
              </VCardTitle>
            </VCard>
          </div>
        </VCardText>
      </VCard>
      <VCard v-else>
        <VCardTitle
          v-if="
            $can('ManagerPlanForm', 'ManagerPlan') &&
            userData.role === 'MANAGER'
          "
        >
          <VBtn @click="openFormDialog" color="light-primary" size="small">
            Добавить план продаж</VBtn
          >
        </VCardTitle>
        <VCardText class="mt-4"
          ><strong>Пока нет созданных планов продаж</strong></VCardText
        >
      </VCard>
    </VCol>
    <FormManagerPlanDialog
      :manager-id="props.userId"
      @fetchList="getManagerStats"
      ref="formManagerPlanDialog"
    />
  </VRow>
</template>

<style scoped>
.progress-column {
  width: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 5px;
}

.progress-wrapper {
  position: relative;
  height: 160px;
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-bar {
  position: absolute;
  bottom: 0;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  color: #fff;
  font-size: 0.85rem;
  font-weight: bold;
  padding-bottom: 4px;
  border-radius: 8px 8px 0 0;
  transition: height 0.3s ease;
}

.progress-percent {
  padding: 4px;
  text-align: center;
  white-space: nowrap;
  font-size: 1.2rem;
  width: 100%;
}

.progress-emoji {
  position: absolute;
  top: 6px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 1.3rem;
}

.progress-title {
  margin-top: 4px;
  text-align: center;
  font-size: 0.85rem;
  font-weight: 500;
}
.weeks-container {
  display: flex;
  overflow-x: auto;
  padding-bottom: 8px;
}

.week-card {
  min-width: 220px;
  max-width: 280px;
  flex: 1;
}

.progress-container {
  display: flex;
  justify-content: space-around;
}

.stats-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.85rem;
}

.stat-value {
  font-size: 1.1rem;
  font-weight: 500;
}

.current-week {
  border: 2px solid #2196f3 !important;
}

.future-week {
  opacity: 0.8;
}
</style>
