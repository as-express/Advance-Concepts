<script setup lang="ts">
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { ref, watch, computed } from 'vue'
import { useDisplay } from 'vuetify'
import type IUpdateProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'


const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Props {
  shopProductId: number
  botStartTime: string | null
  botEndTime: string | null
  name: string
}

const isPreloader = ref(false)
const isDialogVisible = ref(true)
const isStartTimeClockVisible = ref(false)
const isEndTimeClockVisible = ref(false)
const { mobile } = useDisplay()

const { sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (
    e: 'update',
    payload: IUpdateProduct,
  ): void
}

const close = () => {
  emit('close')
}

const triggerUpdate = () => {
  emit('update', {
    id: props.shopProductId,
    botStartTime: botStartTimeInput.value,
    botEndTime: botEndTimeInput.value,
  })
}

const isAllDay = ref(false)

const startTimeHours = ref<number | null>(null)
const startTimeMinutes = ref<number | null>(null)
const endTimeHours = ref<number | null>(null)
const endTimeMinutes = ref<number | null>(null)

const startTimeInputRef = ref<HTMLInputElement | null>(null)
const endTimeInputRef = ref<HTMLInputElement | null>(null)

const isTimeInputsDisabled = computed(() => isAllDay.value)

const isValidTime = (timeString: string): boolean => {
  if (!timeString) return true
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/
  return timeRegex.test(timeString)
}

const botStartTimeInput = computed({
  get: () => {
    if (isAllDay.value) {
      return ''
    }
    if (startTimeHours.value !== null && startTimeMinutes.value !== null) {
      return `${String(startTimeHours.value).padStart(2, '0')}:${String(
        startTimeMinutes.value,
      ).padStart(2, '0')}`
    }
    return ''
  },
  set: (newValue) => {
    if (!isAllDay.value) {
      if (isValidTime(newValue)) {
        const [hours, minutes] = newValue.split(':').map(Number)
        startTimeHours.value = hours
        startTimeMinutes.value = minutes
        isAllDay.value = false
      } else if (newValue) {
      } else {
        startTimeHours.value = null
        startTimeMinutes.value = null
      }
    }
  },
})

const botEndTimeInput = computed({
  get: () => {
    if (isAllDay.value) {
      return ''
    }
    if (endTimeHours.value !== null && endTimeMinutes.value !== null) {
      return `${String(endTimeHours.value).padStart(2, '0')}:${String(
        endTimeMinutes.value,
      ).padStart(2, '0')}`
    }
    return ''
  },
  set: (newValue) => {
    if (!isAllDay.value) {
      if (isValidTime(newValue)) {
        const [hours, minutes] = newValue.split(':').map(Number)
        endTimeHours.value = hours
        endTimeMinutes.value = minutes
        isAllDay.value = false
      } else if (newValue) {
      } else {
        endTimeHours.value = null
        endTimeMinutes.value = null
      }
    }
  },
})

watch(
  () => [props.botStartTime, props.botEndTime],
  ([newStartTime, newEndTime]) => {
    if (newStartTime === null && newEndTime === null) {
      isAllDay.value = true
      startTimeHours.value = null
      startTimeMinutes.value = null
      endTimeHours.value = null
      endTimeMinutes.value = null
    } else {
      isAllDay.value = false
      startTimeHours.value = newStartTime
        ? parseInt(newStartTime.split(':')[0], 10)
        : null
      startTimeMinutes.value = newStartTime
        ? parseInt(newStartTime.split(':')[1], 10)
        : null
      endTimeHours.value = newEndTime
        ? parseInt(newEndTime.split(':')[0], 10)
        : null
      endTimeMinutes.value = newEndTime
        ? parseInt(newEndTime.split(':')[1], 10)
        : null
    }
  },
  { immediate: true },
)

watch(isAllDay, (newValue) => {
  if (newValue) {
    startTimeHours.value = null
    startTimeMinutes.value = null
    endTimeHours.value = null
    endTimeMinutes.value = null
  }
})

const updateBotTiming = async () => {
  isPreloader.value = true

  const payload = {
    id: props.shopProductId,
    botStartTime: isAllDay.value ? null : botStartTimeInput.value,
    botEndTime: isAllDay.value ? null : botEndTimeInput.value,
  }

  const { requestStatus } = <RequestResult>(
    await sendPost('shop/product/update', payload)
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
    <VDialog
      v-model="isDialogVisible"
      scrollable
      persistent
      :max-width="mobile ? '95%' : '600'"
    >
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Настройка промежутка работы бота </VCardTitle>
          <VCardTitle>Товар: {{ props.name }} </VCardTitle>
        </VCardItem>
        <VDivider />

        <VCardText>
          <VRow class="mb-4">
            <VCol cols="12">
              <VCheckbox v-model="isAllDay" label="Круглосуточно" />
            </VCol>
          </VRow>
          <VRow>
            <VCol cols="12" md="6" class="relative">
              <VTextField
                v-model="botStartTimeInput"
                label="Время начала (ЧЧ:ММ)"
                :rules="[
                  (v) =>
                    !isTimeInputsDisabled
                      ? isValidTime(v) || 'Некорректный формат времени (ЧЧ:ММ)'
                      : true,
                ]"
                @focus="isStartTimeClockVisible = !isTimeInputsDisabled"
                ref="startTimeInputRef"
                :disabled="isTimeInputsDisabled"
              />
            </VCol>

            <VCol cols="12" md="6" class="relative">
              <VTextField
                v-model="botEndTimeInput"
                label="Время окончания (ЧЧ:ММ)"
                :rules="[
                  (v) =>
                    !isTimeInputsDisabled
                      ? isValidTime(v) || 'Некорректный формат времени (ЧЧ:ММ)'
                      : true,
                ]"
                @focus="isEndTimeClockVisible = !isTimeInputsDisabled"
                ref="endTimeInputRef"
                :disabled="isTimeInputsDisabled"
              />
            </VCol>
          </VRow>
        </VCardText>

        <VDivider />

        <VCardActions class="justify-end">
          <VBtn
            color="primary"
            @click="updateBotTiming"
            :loading="isPreloader"
            :disabled="
              !isAllDay &&
              (!isValidTime(botStartTimeInput) || !isValidTime(botEndTimeInput))
            "
          >
            Сохранить
          </VBtn>
          <VBtn class="ml-2" @click="close"> Отмена </VBtn>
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
