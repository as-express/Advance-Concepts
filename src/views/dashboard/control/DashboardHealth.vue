<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const { sendGet, sendPost } = senderRequest()

const isPreloader = ref(true)
const heartColor = ref('success')

const groupList = ref([])

// Определение цвета сердца в зависимости от ошибок
const findError = (services: any) => {
  const findErrorIndex = services.findIndex((item: any) => item.errorCount > 0)
  if (findErrorIndex !== -1) {
    heartColor.value = 'error'
    return true
  }
  return false
}

// Получение данных
const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('control/stats/get-farm-stats', {})
  )
  if (requestStatus) groupList.value = data.list

  isPreloader.value = false
}

fetch()

const resolveColor = (errorCount: number) => {
  return errorCount > 0 ? 'text-error' : 'text-success'
}

// Очистка ошибок для отдельного сервиса
const clearServiceErrors = async (id: string) => {
  const { requestStatus } = <RequestResult>(
    await sendPost('health/clear-service-errors', { id })
  )
  if (requestStatus) {
    heartColor.value = 'success'
    fetch()
  }
}

// Очистка ошибок для всех сервисов
const clearServicesErrors = async () => {
  const { requestStatus } = <RequestResult>(
    await sendPost('health/clear-services-errors', {})
  )
  if (requestStatus) {
    heartColor.value = 'success'
    fetch()
  }
}

// Колонки - имена объектов
const columns = computed(() => groupList.value.map((item) => item.name))

// Функция для преобразования времени в интервал
const formatTimeInterval = (date: string) => {
  const createdDate = new Date(date)
  const startHour = createdDate.getHours() - 1
  const endHour = createdDate.getHours()
  return {
    interval: `${startHour}:00-${endHour}:00`,
    timestamp: createdDate.getTime(), // Для сортировки используем timestamp
  }
}

// Получение всех уникальных интервалов времени с сортировкой
const times = computed(() => {
  const allTimes = groupList.value.flatMap((item) =>
    item.array.map((el) => formatTimeInterval(el.createdDate)),
  )

  // Убираем дубликаты по интервалу времени и сортируем по timestamp
  const uniqueTimes = [
    ...new Map(allTimes.map((item) => [item.interval, item])).values(),
  ]

  return uniqueTimes
    .sort((a, b) => b.timestamp - a.timestamp)
    .map((item) => item.interval)
})

// Функция для получения successCount по имени и времени
const getSuccessCount = (name: any, time: any) => {
  const item = groupList.value.find((item) => item.name === name)
  if (item) {
    const arrayItem = item.array.find(
      (el) => formatTimeInterval(el.createdDate).interval === time,
    )
    return arrayItem ? arrayItem.successCount : null
  }
  return null
}

// Функция для подсчета суммы successCount для времени
const getTotalSuccessCount = (time: any) => {
  return columns.value.reduce((sum, name) => {
    const count = getSuccessCount(name, time)
    return sum + (count || 0)
  }, 0)
}
</script>

<template>
  <VCard class="pb-2">
    <VCardText class="pb-3">
      <h6
        class="text-lg text-no-wrap font-weight-semibold d-flex align-center gap-3"
      >
        <VIcon icon="tabler-heart-filled" :color="heartColor" />
        Здоровье DEMETRA
      </h6>
    </VCardText>

    <div v-if="!isPreloader">
      <div class="table-container">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Время</th>
              <th v-for="name in columns" :key="name">{{ name }}</th>
              <th>Итого</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(time, index) in times" :key="index">
              <td>{{ time }}</td>
              <td v-for="name in columns" :key="name">
                {{
                  (getSuccessCount(name, time) / 3600).toFixed(0) + '/c' || '-'
                }}
              </td>
              <td>
                {{ (getTotalSuccessCount(time) / 3600).toFixed(0) + '/c' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div v-else class="pa-6">
      <PreloaderCircular />
    </div>
  </VCard>
</template>

<style lang="css">
.v-expansion-panel__shadow {
  box-shadow: unset !important;
}
.table-container {
  width: 100%;
  overflow-x: auto;
}

.custom-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid;
  border-color: rgb(var(--v-theme-surface)) !important;
  font-size: 14px;
}

.custom-table th,
.custom-table td {
  border: 1px solid;
  border-color: rgb(var(--v-theme-secondary)) !important;
  padding: 8px 12px;
  text-align: center;
}

.custom-table th {
  background-color: rgb(var(--v-theme-surface)) !important;
  font-weight: bold;
}

.custom-table td:first-child {
  /* font-weight: bold;
  color: rgb(var(--v-theme-primary)) !important;
  text-align: left; */
  cursor: pointer;
}

/* .custom-table tbody tr:hover {
  background-color: rgb(var(--v-theme-white)) !important;
} */

@media screen and (max-width: 600px) {
  .custom-table {
    font-size: 12px;
  }

  .custom-table th,
  .custom-table td {
    padding: 6px 8px;
  }

  .table-container {
    overflow-x: auto;
  }
}
</style>
