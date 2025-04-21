<script setup lang="ts">
import { ref, computed } from 'vue'
import senderRequest, { RequestResult } from '@/shared/request'
import { getUserData } from '@/app/router/utils'

interface Plan {
  id: number
  managerId: number
  year: number
  month: number
  newClientsPaymentPlan: number
  oldClientsPaymentPlan: number
  createdDate: string
}

interface Props {
  managerId: number
}

interface CreatePlanPayload {
  managerId: number
  year: number
  month: number
  newClientsPaymentPlan: number
  oldClientsPaymentPlan: number
}

const props = defineProps<Props>()
const emit = defineEmits(['fetchList'])

const userData = ref(getUserData())

const { sendGet, sendPost } = senderRequest()

const isHistoryDialogVisible = ref(false)
const isCreating = ref(false)
const history = ref<Plan[]>([])
const newPlan = ref<Omit<CreatePlanPayload, 'managerId'>>({
  year: null,
  month: null,
  newClientsPaymentPlan: 0,
  oldClientsPaymentPlan: 0,
})

const existingPlans = computed(() =>
  history.value.map((plan) => `${plan.year}-${plan.month}`),
)

const availableYears = computed(() => {
  const currentYear = new Date().getFullYear()
  return [currentYear - 1, currentYear]
})

const months = [
  { value: 1, title: 'Январь' },
  { value: 2, title: 'Февраль' },
  { value: 3, title: 'Март' },
  { value: 4, title: 'Апрель' },
  { value: 5, title: 'Май' },
  { value: 6, title: 'Июнь' },
  { value: 7, title: 'Июль' },
  { value: 8, title: 'Август' },
  { value: 9, title: 'Сентябрь' },
  { value: 10, title: 'Октябрь' },
  { value: 11, title: 'Ноябрь' },
  { value: 12, title: 'Декабрь' },
]

const maxAllowedDate = computed(() => {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 1)
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  }
})

const isDateValid = computed(() => {
  if (!newPlan.value.year || !newPlan.value.month) return false
  const selectedDate = new Date(newPlan.value.year, newPlan.value.month - 1)
  const maxDate = new Date(
    maxAllowedDate.value.year,
    maxAllowedDate.value.month - 1,
  )
  return selectedDate >= maxDate
})

const canCreate = computed(() => {
  return (
    isDateValid.value &&
    !createPlanErrors.value.duplicate &&
    newPlan.value.newClientsPaymentPlan > 0 &&
    newPlan.value.oldClientsPaymentPlan > 0
  )
})

const createPlanErrors = ref<{
  year?: string
  month?: string
  duplicate?: string
  date?: string
}>({})

const getMonthAndYear = (year: number, month: number): string => {
  const monthNames = [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ]
  return `${monthNames[month - 1]} ${year}`
}

const openHistoryDialog = async () => {
  isHistoryDialogVisible.value = true
  await fetchList()
}

const closeHistoryDialog = () => {
  isHistoryDialogVisible.value = false
  isCreating.value = false
}

const startCreatePlan = () => {
  isCreating.value = true
  const now = new Date()

  for (
    let year = now.getFullYear();
    year >= maxAllowedDate.value.year;
    year--
  ) {
    const startMonth = year === now.getFullYear() ? now.getMonth() + 1 : 12
    for (let month = startMonth; month >= 1; month--) {
      if (!existingPlans.value.includes(`${year}-${month}`)) {
        newPlan.value.year = year
        newPlan.value.month = month
        return
      }
    }
  }
}

const cancelCreate = () => {
  isCreating.value = false
  newPlan.value = {
    year: null,
    month: null,
    newClientsPaymentPlan: 0,
    oldClientsPaymentPlan: 0,
  }
  createPlanErrors.value = {}
}

const fetchList = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('/control/user/manager/plan/get-history-list', {
      managerId: props.managerId,
      pagination: { perPage: 12, currentPage: 1 },
    })
  )

  if (requestStatus) {
    history.value = data.list.sort(
      (a, b) => new Date(b.year, b.month - 1) - new Date(a.year, a.month - 1),
    )
  }
}

const createPlan = async () => {
  createPlanErrors.value = {}

  if (!newPlan.value.year) createPlanErrors.value.year = 'Выберите год'
  if (!newPlan.value.month) createPlanErrors.value.month = 'Выберите месяц'

  const key = `${newPlan.value.year}-${newPlan.value.month}`
  if (existingPlans.value.includes(key)) {
    createPlanErrors.value.duplicate = 'План за этот месяц уже существует'
  }

  if (!isDateValid.value) {
    createPlanErrors.value.date =
      'Можно создавать планы только за период не позднее года назад'
  }

  if (Object.keys(createPlanErrors.value).length > 0) return

  const payload: CreatePlanPayload = {
    ...newPlan.value,
    managerId: props.managerId,
  }

  const { requestStatus } = await sendPost(
    '/control/user/manager/plan/form',
    payload,
  )

  if (requestStatus) {
    await fetchList()
    cancelCreate()
    emit('fetchList')
  }
}

defineExpose({ openHistoryDialog, closeHistoryDialog })
</script>

<template>
  <div>
    <VDialog max-width="800" :model-value="isHistoryDialogVisible" scrollable>
      <DialogCloseBtn @click="closeHistoryDialog" />
      <VCard class="pa-6">
        <VCardTitle class="d-flex justify-space-between align-center mb-4">
          <span class="text-h5">История планов продаж</span>
          <VBtn
            v-if="!isCreating && userData.role === 'MANAGER'"
            color="primary"
            @click="startCreatePlan"
          >
            Создать план
          </VBtn>
        </VCardTitle>

        <VForm v-if="isCreating" class="mb-6">
          <VRow>
            <VCol cols="12" md="6">
              <VSelect
                v-model="newPlan.year"
                :items="availableYears"
                label="Год"
                :error-messages="createPlanErrors.year"
                required
              />
            </VCol>

            <VCol cols="12" md="6">
              <VSelect
                v-model="newPlan.month"
                :items="months"
                item-title="title"
                item-value="value"
                label="Месяц"
                :error-messages="createPlanErrors.month"
                required
              />
            </VCol>

            <VCol cols="12" md="6">
              <VTextField
                v-model.number="newPlan.newClientsPaymentPlan"
                label="Оплата от новых партнеров"
                type="number"
                min="0"
                step="1000"
                required
              />
            </VCol>

            <VCol cols="12" md="6">
              <VTextField
                v-model.number="newPlan.oldClientsPaymentPlan"
                label="Оплата от старых партнеров"
                type="number"
                min="0"
                step="1000"
                required
              />
            </VCol>

            <VCol cols="12">
              <div class="d-flex gap-4 align-center">
                <VBtn
                  color="primary"
                  :disabled="!canCreate"
                  @click="createPlan"
                >
                  Сохранить
                </VBtn>
                <VBtn variant="tonal" color="secondary" @click="cancelCreate">
                  Отмена
                </VBtn>
                <div v-if="createPlanErrors.duplicate" class="text-error">
                  {{ createPlanErrors.duplicate }}
                </div>
                <div v-if="createPlanErrors.date" class="text-error">
                  {{ createPlanErrors.date }}
                </div>
              </div>
            </VCol>
          </VRow>
        </VForm>

        <VTable v-if="history.length > 0">
          <thead>
            <tr>
              <th class="text-left">Период</th>
              <th class="text-right">Оплата от новых партнеров</th>
              <th class="text-right">Оплата от старых партнеров</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="plan in history" :key="plan.id">
              <td>{{ getMonthAndYear(plan.year, plan.month) }}</td>
              <td class="text-right">
                {{ plan.newClientsPaymentPlan.toLocaleString('ru-RU') }} ₸
              </td>
              <td class="text-right">
                {{ plan.oldClientsPaymentPlan.toLocaleString('ru-RU') }} ₸
              </td>
            </tr>
          </tbody>
        </VTable>
        <div v-else class="text-center py-4">Нет данных о планах продаж</div>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.v-menu__content {
  z-index: 3000 !important;
}

.v-dialog__content {
  contain: layout;
  transform: none;
}

.v-card {
  overflow: visible;
}

.v-dialog > .v-overlay__content > form {
  overflow: visible;
}

.v-select__menu {
  position: absolute;
  z-index: 3001;
}
</style>
