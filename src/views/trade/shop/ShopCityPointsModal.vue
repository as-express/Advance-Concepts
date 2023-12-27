<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import StatusBoolean from '@/views/components/resolvers/StatusBoolean.vue'

interface Props {
  id: number
}
const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const isPreloader = ref(false)
const isDialogVisible = true

const {
  sendGet,
} = senderRequest()

interface Emit {
  (e: 'close'): void
}

const pointList = ref([])

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop-city-point/get-list', {
    shopId: props.id,
  })

  if (requestStatus) {
    const { list } = data

    if (list)
      pointList.value = list
  }
  isPreloader.value = false
}

fetchList()

const close = () => {
  emit('close')
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    scrollable
    persistent
    max-width="800"
  >
    <DialogCloseBtn @click="close" />

    <VCard>
      <VCardItem class="pb-5">
        <VCardTitle>Точки продаж</VCardTitle>
      </VCardItem>

      <VDivider />
      <VCardText
        style="max-height: 300px"
        class="pa-0"
      >
        <VTable
          v-if="!isPreloader"
          class="border-b-0"
        >
          <thead>
            <tr class="tr-shop">
              <th>Название</th>
              <th>Город</th>
              <th>Адрес</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(point, indexPoint) in pointList"
              :key="indexPoint"
              :class="indexPoint % 2 ? 'tr-shop' : ''"
            >
              <td class="font-weight-semibold">
                {{ point.name }}
              </td>
              <td>{{ point.cityName }}</td>
              <td>
                <div class="point-address">
                  {{ point.address }}
                </div>
              </td>
              <td>
                <StatusBoolean
                  :status="point.status"
                  enabled-text="Включена"
                  disabled-text="Отключена"
                  disabled-color="error"
                />
              </td>
            </tr>
          </tbody>
        </VTable>
        <PreloaderCircular
          v-else
          class="pa-4"
        />
      </VCardText>

      <VDivider class="border-0" />

      <VCardText
        class="d-flex justify-end flex-wrap gap-3 pt-5"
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
