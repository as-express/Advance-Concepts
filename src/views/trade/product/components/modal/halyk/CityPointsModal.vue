<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import IPoint from '@/entities/trade/shop/product/city/IPoint'
import { useTradeProductStore } from '@/shared//TradeProduct/TradeProductStore'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const { formatNumber, formatHumanGraduation } = formatUtils()
const store = useTradeProductStore()

interface Props {
  points?: IPoint[]
  cityName?: string
  productName?: string
  shopId: number
  productId: string
  parentCityId: number
}

const { sendGet } = senderRequest()

const isPreloader = ref(false)
const isDialogVisible = true

interface Emit {
  (e: 'close'): void
}

const close = () => {
  emit('close')
}

const detourInfo = ref()

// const fetch = async () => {
//   isPreloader.value = true

//   const { requestStatus, data } = <RequestResult>(
//     await sendGet('halyk/shop/product/city/get-detour', {
//       shopId: props.payload.shopId,
//       productId: props.payload.productId,
//       cityId: props.payload.cityId,
//     })
//   )

//   if (requestStatus) detourInfo.value = data.detourInfo

//   isPreloader.value = false
// }

// fetch()
</script>

<template>
  <VDialog v-model="isDialogVisible" persistent width="500">
    <DialogCloseBtn @click="close" />

    <VCard :title="`Точки по городу ${props.cityName}`">
      <VCardText>
        <span class="text-secondary"> Товар: {{ props.productName }} </span>
      </VCardText>
      <VDivider />
      <div v-if="!isPreloader" class="pa-4">
        <div
          v-for="(point, indexPoint) in props.points"
          :key="indexPoint"
          class="text-no-wrap d-flex gap-2 flex-column pa-2"
        >
          <SwitchEditable
            v-model:value="point.isAvailable"
            :enabled-text="point.name"
            :disabled-text="point.name"
            field="isAvailable"
            api="halyk/shop/product/city/change-available-point"
            :payload="{
              id: point?.id,
              shopId: props.shopId,
              productId: props.productId,
              parentCityId: props.parentCityId,
              pointId: point.pointId,
            }"
          />
        </div>
      </div>
      <VCardText v-else-if="!detourInfo">
        <span class="text-secondary">
          {{ $t('pages.product.bot-not-yet-crawled') }}
        </span>
      </VCardText>
      <VCardText v-else>
        <PreloaderCircular class="pa-4" />
      </VCardText>
    </VCard>
  </VDialog>
</template>
