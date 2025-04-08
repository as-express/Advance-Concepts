<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const { sendGet } = senderRequest()

const isPreloader = ref(false)
const selectedService = ref<'KASPI' | 'HALYK' | 'KASPI_REVIEWS'>('KASPI')

const kaspiState = ref<any[]>([])
const halykState = ref<any[]>([])
const kaspiReviewsState = ref<any[]>([])

const fetch = async () => {
  isPreloader.value = true
  const { requestStatus, data } = <RequestResult>(
    await sendGet(`control/stats/get-health-stats`, {
      type: selectedService.value,
    })
  )
  if (requestStatus) {
    switch (selectedService.value) {
      case 'KASPI_REVIEWS':
        kaspiReviewsState.value = data.list
        break
      case 'HALYK':
        halykState.value = data.list
        break
      case 'KASPI':
        kaspiState.value = data.list
        break
    }
  }
  isPreloader.value = false
}

watch(selectedService, fetch)
fetch()

const formatCreatedDate = (date: string): string => {
  const original = new Date(date)
  original.setHours(original.getHours() - 1)

  const fromHour = original.getHours().toString().padStart(2, '0')
  const toHour = (original.getHours() + 1).toString().padStart(2, '0')

  return `${fromHour}:00-${toHour}:00`
}

const isWithinLast10Hours = (date: string): boolean => {
  const now = new Date()
  const target = new Date(date)
  return now.getTime() - target.getTime() <= 13 * 60 * 60 * 1000
}

const formatStat = (stat: any) => {
  if (stat.type === 'STATUS') {
    return stat.count === 0 ? 'Неполадки' : 'Работает'
  }
  return stat.count
}

const timeIntervals = computed(() => {
  const state =
    selectedService.value === 'KASPI'
      ? kaspiState.value
      : selectedService.value === 'HALYK'
      ? halykState.value
      : kaspiReviewsState.value

  const uniqueTimes = new Set<string>()

  state.forEach((item) => {
    item.stats.forEach((stat: any) => {
      if (isWithinLast10Hours(stat.createdDate)) {
        uniqueTimes.add(formatCreatedDate(stat.createdDate))
      }
    })
  })

  return Array.from(uniqueTimes).sort()
})

const headers = computed(() => {
  return [
    { title: 'Название', key: 'description' },
    ...timeIntervals.value.map((time) => ({
      title: time,
      key: time,
    })),
  ]
})

const tableData = computed(() => {
  const state =
    selectedService.value === 'KASPI'
      ? kaspiState.value
      : selectedService.value === 'HALYK'
      ? halykState.value
      : kaspiReviewsState.value

  return state.map((item: any) => {
    const row: any = { description: item.description }

    item.stats.forEach((stat: any) => {
      const timeKey = formatCreatedDate(stat.createdDate)
      if (timeIntervals.value.includes(timeKey)) {
        row[timeKey] = formatStat(stat)
      }
    })

    timeIntervals.value.forEach((time) => {
      if (!(time in row)) {
        row[time] = '-'
      }
    })

    return row
  })
})
</script>

<template>
  <VCard>
    <h6
      class="text-lg text-no-wrap font-weight-semibold d-flex align-center gap-3 justify-center mt-4"
    >
      <VIcon icon="tabler-heart-filled" color="success" />
      Здоровье системы
    </h6>

    <VTabs v-model="selectedService" background-color="primary" grow>
      <VTab value="KASPI">Kaspi</VTab>
      <VTab value="HALYK">Halyk</VTab>
      <VTab value="KASPI_REVIEWS">Отзывник</VTab>
    </VTabs>

    <VRow no-gutters>
      <VCol cols="12" md="12">
        <VCardText>
          <div v-if="!isPreloader && tableData.length">
            <VTable>
              <thead>
                <tr>
                  <th v-for="header in headers" :key="header.key">
                    {{ header.title }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in tableData" :key="index">
                  <td v-for="header in headers" :key="header.key">
                    <span
                      v-if="row[header.key] === 'Неполадки'"
                      class="text-error"
                    >
                      {{ row[header.key] }}
                      <VIcon size="20" icon="tabler-x" class="animate-cloud" />
                    </span>
                    <span
                      v-else-if="row[header.key] === 'Работает'"
                      class="text-success"
                    >
                      {{ row[header.key] }}
                      <VIcon icon="tabler-check" class="animate-flash" />
                    </span>
                    <span v-else>
                      {{ row[header.key] }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>
          <div v-else-if="isPreloader" class="pa-6">
            <PreloaderCircular />
          </div>
          <div v-else class="mt-4 text-secondary">Данных ещё нет</div>
        </VCardText>
      </VCol>
    </VRow>
  </VCard>
</template>

<style lang="scss" scoped>
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}

@keyframes cloudMove {
  0% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(5px);
  }
  100% {
    transform: translateX(0);
  }
}

.animate-cloud {
  animation: cloudMove 1s infinite;
}

@keyframes flashBlink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-flash {
  animation: flashBlink 0.8s infinite;
}
</style>
