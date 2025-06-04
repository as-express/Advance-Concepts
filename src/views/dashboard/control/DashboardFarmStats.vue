<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import { ref, computed } from 'vue'

const { sendGet } = senderRequest()

const isPreloader = ref(true)
const heartColor = ref('success')

const groupList = ref([])

const findError = (services: any) => {
  const findErrorIndex = services.findIndex((item: any) => item.errorCount > 0)
  if (findErrorIndex !== -1) {
    heartColor.value = 'error'
    return true
  }
  return false
}

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('control/stats/get-farm-stats', {})
  )
  if (requestStatus) {
    groupList.value = data.list.map((group) => ({
      ...group,
      array: group.array.sort(
        (a: any, b: any) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime(),
      ),
    }))
    if (groupList.value.length > 0) {
      groupList.value.forEach((group) => findError(group.array))
    }
  }

  isPreloader.value = false
}

fetch()

const columns = computed(() => groupList.value.map((item) => item.name))

const formatTimeInterval = (date: string) => {
  const createdDate = new Date(date)
  const startHour = createdDate.getHours() - 1
  const endHour = createdDate.getHours()
  return `${startHour < 0 ? '0' : startHour}:00-${endHour}:00`
}

const timeToNumber = (time: string): number => {
  const [start] = time.split('-')
  const [hours, minutes] = start.split(':').map(Number)
  return hours * 60 + minutes
}

const times = computed(() => {
  const allTimes = groupList.value.flatMap((item) =>
    item.array.map((el) => formatTimeInterval(el.createdDate)),
  )

  const uniqueTimesSet = new Set(allTimes)
  const uniqueTimesArray = Array.from(uniqueTimesSet)

  return uniqueTimesArray
    .sort((a, b) => timeToNumber(a) - timeToNumber(b))
    .reverse()
})
const getSuccessCount = (name: any, time: any) => {
  const item = groupList.value.find((item) => item.name === name)
  if (item) {
    const arrayItem = item.array.find(
      (el) => formatTimeInterval(el.createdDate) === time,
    )
    return arrayItem ? arrayItem.successCount : null
  }
  return null
}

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
        <VIcon icon="tabler-server" :color="heartColor" />
        Статистика ферм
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
            <tr v-for="time in times" :key="time">
              <td>{{ time }}</td>
              <td v-for="name in columns" :key="name">
                {{
                  getSuccessCount(name, time) !== null
                    ? (getSuccessCount(name, time) / 3600).toFixed(0) + '/c'
                    : '-'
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
  cursor: pointer;
}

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
