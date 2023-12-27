<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const {
  sendGet,
} = senderRequest()

interface Props {
  payload: {
    productId: number
    cityId: number
    key: string
  }
}
const isPreloader = ref(false)
const isDialogVisible = true

interface Emit {
  (e: 'close'): void
}

const close = () => {
  emit('close')
}

const cities = ref([])

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop-offer/get-pos-cities', props.payload, 'omarket')

  if (requestStatus)
    cities.value = data.cities
}

fetch()

const resolveTitle = () => {
  if (props.payload.key === 'firstCities')
    return { text: 'Города на 1 месте', color: 'success' }

  if (props.payload.key === 'twoCities')
    return { text: 'Города на 2 месте', color: 'info' }

  if (props.payload.key === 'otherCities')
    return { text: 'Города на остальных местах', color: 'warning' }

  return { text: 'Города не найдены', color: 'error' }
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    scrollable
    persistent
    max-width="400"
  >
    <DialogCloseBtn @click="close" />

    <VCard>
      <VCardItem class="pb-5">
        <VCardTitle :class="`text-${resolveTitle().color}`">
          {{ resolveTitle().text }}
        </VCardTitle>
      </VCardItem>
      <VDivider />
      <VCardText
        style="max-height: 350px;"
      >
        <div v-if="cities.length">
          <div
            v-for="(city, index) in cities"
            :key="index"
          >
            <div :class="`${index !== 0 ? 'mt-2' : ''}`">
              <span class="text-disabled">{{ index + 1 }}.</span> {{ city.name }}
            </div>
          </div>
        </div>
        <div
          v-else
          class="text-secondary"
        >
          Города отсутствуют
        </div>
      </VCardText>
      <VDivider />

      <VCardText
        class="d-flex justify-end align-center flex-wrap gap-3 pt-5"
      >
        <VBtn
          color="secondary"
          variant="tonal"
          @click="close"
        >
          Закрыть
        </VBtn>
      </VCardText>
    </VCard>
  </VDialog>
</template>
