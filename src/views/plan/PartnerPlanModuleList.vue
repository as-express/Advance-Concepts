<script lang="ts" setup>
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import notFoundImage from '@/assets/images/illustrations/sitting-man-with-laptop.png'
import ShopPlan from '@/views/trade/shop/ShopPlan.vue'
import ShopFreezing from '@/views/trade/shop/ShopFreezing.vue'

const props = defineProps<Props>()

const {
  sendGet,
  sendPost,
} = senderRequest()

interface Props {
  partnerId?: number
}

const isPreloader = ref(false)
const isConfirmFreezingDialogOpen = ref(false)
const isChangePaymentCycleDialogOpen = ref(false)
const isRenewalDialogOpen = ref(false)

const selectedId = ref(0)

const kaspiShops = ref([])

const fetch = async () => {
  isPreloader.value = true

  const payload = {
    ownerPartnerId: 0,
  }

  if (props.partnerId)
    payload.ownerPartnerId = props.partnerId
  const { requestStatus, data } = <RequestResult> await sendGet('partner-plan/get-partner-plan', payload)

  if (requestStatus)
    kaspiShops.value = data.kaspiShops

  isPreloader.value = false
}

// fetch()

const selectEntity = (id: number, type: string) => {
  selectedId.value = id
  if (type === 'freezingModule')
    isConfirmFreezingDialogOpen.value = true
  if (type === 'changePaymentCycle')
    isChangePaymentCycleDialogOpen.value = true
  if (type === 'renewalModule')
    isRenewalDialogOpen.value = true
}

const freezingModule = async (confirm: boolean) => {
  if (!confirm) {
    selectedId.value = 0

    return
  }

  const res = <RequestResult> await sendPost('shop/freezing', {
    id: selectedId.value,
  })

  if (res.requestStatus)
    await fetch()
}
</script>

<template>
  <div v-if="!isPreloader">
    <div
      v-if="kaspiShops.length === 0"
      class="justify-center h-100 align-center border"
    >
      <div class="text-center mt-8 mb-8 flex flex-col items-center justify-center">
        <img
          class="w-72"
          :src="notFoundImage"
        >
        <h2 class="mt-2">
          Подключенные модули отсутствуют
        </h2>
      </div>
    </div>
    <VRow v-else>
      <VCol
        cols="12"
        md="12"
      >
        <h2 class="font-weight-semibold d-flex align-center gap-3">
          <VIcon
            size="24"
            icon="tabler-building-store"
          />Магазины
        </h2>
      </VCol>
      <VCol
        v-for="(row, indexModule) in kaspiShops"
        :key="indexModule"
        cols="12"
      >
        <VCard>
          <VCardText class="border-b">
            <div class="d-flex justify-space-between align-center">
              <div
                class="d-flex align-center"
              >
                <div class="font-weight-bold">
                  {{ row.name }}
                </div>
              </div>
              <div>
                <VBtn
                  v-if="!row.planFreezing"
                  size="small"
                  variant="outlined"
                  color="secondary"
                  class="mr-2"
                  @click="selectEntity(row.id, 'freezingModule')"
                >
                  Заморозить
                </VBtn>
              </div>
            </div>
          </VCardText>
          <div class="position-relative">
            <ShopFreezing
              v-if="row.planFreezing"
              :id="row.id"
              @update="fetch"
            />
            <div
              class="d-flex flex-wrap"
              :class="{ shopBlur: row.planFreezing }"
            >
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    Информация
                  </div>
                  <p class="mt-2 text-sm">
                    KASPI магазин - управление товарами, бот автокорректировки цен.
                  </p>
                </VCardText>
              </div>
              <VDivider vertical />
              <div class="shopConfig">
                <VCardText>
                  <div class="font-weight-semibold">
                    Тариф
                  </div>
                  <p class="text-sm pt-1 text-error" />
                  <ShopPlan :shop="row" />
                </VCardText>
              </div>
            </div>
          </div>
        </VCard>
      </VCol>
    </VRow>
    <ConfirmationDialog
      v-model:isDialogVisible="isConfirmFreezingDialogOpen"
      :confirmation-msg="`${'Заморозить модуль'}?`"
      additional-msg="Оплата за модуль списываться не будет. Модуль не будет работать в полном объеме."
      @confirm="freezingModule"
    />
    <ChangePaymentCycleModal
      v-if="isChangePaymentCycleDialogOpen"
      :id="selectedId"
      @update-rows="fetch"
      @close="isChangePaymentCycleDialogOpen = false"
    />
    <RenewalModal
      v-if="isRenewalDialogOpen"
      @update-rows="fetch"
      @close="isRenewalDialogOpen = false"
    />
  </div>
  <PreloaderCircular v-else />
</template>

<style lang="scss">
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}

.shopConfig {
  flex: 1 1 300px;
}
.shopBlur {
  filter: blur(7px);
}
</style>
