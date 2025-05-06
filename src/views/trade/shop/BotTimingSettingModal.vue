<script setup lang="ts">
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { ref, watch, computed } from 'vue'
import { useDisplay } from 'vuetify'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Props {
  id: number
  botStartTime: string | null
  botEndTime: string | null
}

const isPreloader = ref(false)
const isDialogVisible = ref(true)
const isStartTimeClockVisible = ref(false)
const isEndTimeClockVisible = ref(false)
const { mobile } = useDisplay()

const { sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const close = () => {
  emit('close')
}

const triggerUpdate = () => {
  emit('update')
}

const startTimeHours = ref<number | null>(null)
const startTimeMinutes = ref<number | null>(null)
const endTimeHours = ref<number | null>(null)
const endTimeMinutes = ref<number | null>(null)

const startTimeInputRef = ref<HTMLInputElement | null>(null)
const endTimeInputRef = ref<HTMLInputElement | null>(null)

const isValidTime = (timeString: string): boolean => {
  if (!timeString) return true // Allow empty input
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/
  return timeRegex.test(timeString)
}

const botStartTimeInput = computed({
  get: () => {
    if (startTimeHours.value !== null && startTimeMinutes.value !== null) {
      return `${String(startTimeHours.value).padStart(2, '0')}:${String(startTimeMinutes.value).padStart(2, '0')}`
    }
    return ''
  },
  set: (newValue) => {
    if (isValidTime(newValue)) {
      const [hours, minutes] = newValue.split(':').map(Number)
      startTimeHours.value = hours
      startTimeMinutes.value = minutes
    } else if (newValue) {
      // Optionally provide feedback to the user if the input is invalid
    } else {
      startTimeHours.value = null
      startTimeMinutes.value = null
    }
  },
})

const botEndTimeInput = computed({
  get: () => {
    if (endTimeHours.value !== null && endTimeMinutes.value !== null) {
      return `${String(endTimeHours.value).padStart(2, '0')}:${String(endTimeMinutes.value).padStart(2, '0')}`
    }
    return ''
  },
  set: (newValue) => {
    if (isValidTime(newValue)) {
      const [hours, minutes] = newValue.split(':').map(Number)
      endTimeHours.value = hours
      endTimeMinutes.value = minutes
    } else if (newValue) {
      // Optionally provide feedback to the user if the input is invalid
    } else {
      endTimeHours.value = null
      endTimeMinutes.value = null
    }
  },
})

watch(
  () => [props.botStartTime, props.botEndTime],
  ([newStartTime, newEndTime]) => {
    startTimeHours.value = newStartTime ? parseInt(newStartTime.split(':')[0], 10) : null
    startTimeMinutes.value = newStartTime ? parseInt(newStartTime.split(':')[1], 10) : null
    endTimeHours.value = newEndTime ? parseInt(newEndTime.split(':')[0], 10) : null
    endTimeMinutes.value = newEndTime ? parseInt(newEndTime.split(':')[1], 10) : null
  },
  { immediate: true }
)

const setStartTimeFromClock = (time: string) => {
  botStartTimeInput.value = time
  isStartTimeClockVisible.value = false
}

const setEndTimeFromClock = (time: string) => {
  botEndTimeInput.value = time
  isEndTimeClockVisible.value = false
}

const updateBotTiming = async () => {
  if (!isValidTime(botStartTimeInput.value) || !isValidTime(botEndTimeInput.value)) {
    // Можно добавить уведомление об ошибке валидации
    return
  }

  isPreloader.value = true

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/update-option', {
      id: props.id,
      botStartTime: botStartTimeInput.value,
      botEndTime: botEndTimeInput.value,
    })
  )

  if (requestStatus) {
    triggerUpdate()
    close()
  }

  isPreloader.value = false
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent :max-width="mobile ? '95%' : '600'">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Настройка промежутка работы бота</VCardTitle>
        </VCardItem>
        <VDivider />

        <VCardText>
          <VRow>
            <VCol cols="12" md="6" class="relative">
              <VTextField
                v-model="botStartTimeInput"
                label="Время начала (ЧЧ:ММ)"
                :rules="[(v) => isValidTime(v) || 'Некорректный формат времени (ЧЧ:ММ)']"
                @focus="isStartTimeClockVisible = true"
                ref="startTimeInputRef"
              />
              <VMenu
                v-model="isStartTimeClockVisible"
                :close-on-content-click="false"
                :activator="startTimeInputRef"
                offset
              >
                <VTimePicker format="24hr" @update:model-value="setStartTimeFromClock" :model-value="botStartTimeInput" />
              </VMenu>
            </VCol>

            <VCol cols="12" md="6" class="relative">
              <VTextField
                v-model="botEndTimeInput"
                label="Время окончания (ЧЧ:ММ)"
                :rules="[(v) => isValidTime(v) || 'Некорректный формат времени (ЧЧ:ММ)']"
                @focus="isEndTimeClockVisible = true"
                ref="endTimeInputRef"
              />
              <VMenu
                v-model="isEndTimeClockVisible"
                :close-on-content-click="false"
                :activator="endTimeInputRef"
                offset
              >
                <VTimePicker format="24hr" @update:model-value="setEndTimeFromClock" :model-value="botEndTimeInput" />
              </VMenu>
            </VCol>
          </VRow>
        </VCardText>

        <VDivider />

        <VCardActions class="justify-end">
          <VBtn color="primary" @click="updateBotTiming" :loading="isPreloader" :disabled="!isValidTime(botStartTimeInput) || !isValidTime(botEndTimeInput)">
            Сохранить
          </VBtn>
          <VBtn class="ml-2" @click="close">
            Отмена
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<style scoped>
.relative {
  position: relative;
}
</style>