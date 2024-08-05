<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import InfoDialog from '@/views/components/InfoDialog.vue'

// Учитывая что наши тарифа будут с такими [{id: 1, name: 'Turbo'}, {id: 2, name: 'Common'}, {id: 3, name: 'Slow'}]
const enum QUEUE_CHANGE_TYPE {
  up = 'up',
  down = 'down',
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Props {
  id: number
  queueTariffId: number
  type: string
}
const pricePerMonth = ref()
const turboMessage = ref()

const isConfirmChangeTariffDialogOpen = ref(false)
const isPreloader = ref(false)
const isDialogVisible = true
const type = ref()

const { sendPost, sendGet } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const tariffList = ref([])

const tariffConstant = [
  {
    id: 1,
    name: 'Turbo-Plus',
    speed: 3,
  },
  {
    id: 2,
    name: 'Turbo',
    speed: 5,
  },
  {
    id: 3,
    name: 'Standard',
    speed: 10,
  },
]

const currentTariffId = ref(props.queueTariffId)
const queueMultiplier = ref(2)

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-queue-tariff', {})
  )

  if (requestStatus) {
    tariffList.value = data.list
    pricePerMonth.value = data.price
    turboMessage.value = `Ваш новый тариф будет составлять ${Math.ceil(
      pricePerMonth.value * queueMultiplier.value,
    )}₸ в месяц`
  }

  isPreloader.value = false
}

watch(currentTariffId, () => {
  if (currentTariffId.value === 2) queueMultiplier.value = 2
  else queueMultiplier.value = 4

  if (currentTariffId.value < props.queueTariffId)
    type.value = QUEUE_CHANGE_TYPE.up
  else type.value = QUEUE_CHANGE_TYPE.down
  turboMessage.value = `Ваш новый тариф будет составлять ${Math.ceil(
    pricePerMonth.value * queueMultiplier.value,
  )}₸ в месяц`
})

fetch()

const close = () => {
  emit('close')
}

const confirmChangeTariff = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus, data } = <RequestResult>(
    await sendPost('shop/change-queue-tariff', {
      shopId: props.id,
      tariffId: currentTariffId.value,
      type: type.value,
    })
  )

  if (requestStatus) {
    emit('update')
    close()
  }
}
</script>

<template>
  <div>
    <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
      <DialogCloseBtn @click="close" />
      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Смена скорости бота</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText style="max-height: 70vh">
          <VRow>
            <VCol class="text-sm">
              <ul>
                <li class="text-info">
                  - Эта функция влияет на скорость бота на товарах со статусом
                  "Жесткий демпинг" и "Средний демпинг".
                </li>
              </ul>
            </VCol>
            <VCol cols="12" md="12">
              <VRadioGroup
                v-model="currentTariffId"
                class="custom-radio-options"
              >
                <VRow>
                  <VCol
                    v-for="(tariff, index) in tariffConstant"
                    :key="index"
                    cols="12"
                    md="4"
                  >
                    <div
                      class="custom-option d-flex flex-column align-center rounded cursor-pointer"
                      :class="currentTariffId === tariff.id ? 'active' : ''"
                      @click="currentTariffId = tariff.id"
                    >
                      <div class="text-center">
                        <h4 class="mb-2">
                          {{ tariff.name }}
                        </h4>
                        <span
                          v-if="tariff.name === 'Turbo-Plus'"
                          class="text-sm text-success text-bold-2"
                        >
                          От 1 до 3 минут
                        </span>
                        <span v-else class="text-sm text-bold-2">
                          До {{ tariff.speed }} минут
                        </span>
                      </div>
                      <VRadio
                        style="margin-inline-start: 0"
                        inline
                        :value="tariff.id"
                        class="mt-1"
                      />
                    </div>
                  </VCol>
                </VRow>
              </VRadioGroup>
            </VCol>
          </VRow>
        </VCardText>
        <VDivider />

        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end align-center flex-wrap gap-3 pt-5"
        >
          <VBtn
            v-if="currentTariffId !== props.queueTariffId"
            variant="outlined"
            @click="isConfirmChangeTariffDialogOpen = true"
          >
            Сменить скоростной тариф
          </VBtn>
          <VBtn color="secondary" variant="tonal" @click="close">
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
    <ConfirmationDialog
      v-if="props.type === 'manager'"
      v-model:isDialogVisible="isConfirmChangeTariffDialogOpen"
      confirmation-msg="Вы уверены?"
      :additional-msg="'Вы меняете тариф магазина'"
      additional-color="warning"
      @confirm="confirmChangeTariff"
    />
    <InfoDialog
      v-else
      v-model:isDialogVisible="isConfirmChangeTariffDialogOpen"
      confirmation-msg="Чтобы сменить скорость бота, нужно обратиться к менеджеру"
      additional-color="warning"
    />
  </div>
</template>

<style lang="scss">
.custom-radio-options {
  .v-selection-control-group {
    inline-size: 100%;
  }
}

.custom-option {
  padding: 0.8rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>
