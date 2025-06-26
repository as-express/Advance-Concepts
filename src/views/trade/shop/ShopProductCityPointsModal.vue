<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import senderRequest from '@/shared/request'
import InputEditable from '@/views/components/editable/InputEditable.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'

interface Props {
  shopId: number
  cityName: string
  productId: string
  parentCityId: number
  points: {
    id: number
    name: string
    stockCount: number
    isAvailable: boolean
    pointId: number
  }[]
}

interface Emit {
  (e: 'close'): void
  (e: 'update', val: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const isPreloader = ref(false)
const isDialogVisible = ref(true)

const { sendPost } = senderRequest()

const close = () => {
  emit('close')
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="600">
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Склады по городу {{ props.cityName }}</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText class="pa-0" style="max-height: 350px">
          <div v-for="point in points" :key="point.id" class="px-10 pt-2">
            <div class="d-flex align-center justify-space-between my-4">
              <div class="flex-grow-1">
                <SwitchEditable
                  v-model:value="point.isAvailable"
                  :enabled-text="point.name"
                  :disabled-text="point.name"
                  field="isAvailable"
                  api="shop/product/city/change-available-point"
                  :payload="{
                    id: point?.id,
                    shopId: props.shopId,
                    productId: props.productId,
                    parentCityId: props.parentCityId,
                    pointId: point.pointId,
                  }"
                />
              </div>

              <div class="ml-2" style="min-width: 40px;">
                <InputEditable
                  :value="point.stockCount"
                  not-visible-append-null
                  format="number"
                  field="stockCount"
                  api="shop/product/city/point/set-stock-count"
                  :payload="{
                    pointIds: [point.id],
                    shopId: props.shopId,
                    productId: props.productId,
                  }"
                  @update:value="(value, data) => (point.stockCount = value)"
                />
              </div>
            </div>
          </div>
        </VCardText>
        <VDivider />
        <VCardText class="d-flex justify-end align-center gap-4">
          <VBtn color="secondary" variant="tonal" @click="close">
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>