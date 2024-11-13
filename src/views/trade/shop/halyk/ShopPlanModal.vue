<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import ConfirmationDialog from '@/views/components/ConfirmationDialog.vue'
import InfoDialog from '@/views/components/InfoDialog.vue'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const { formatNumber } = formatUtils()
interface Props {
  id: number
  tariffId: number
  type: string
}

const isConfirmChangeTariffDialogOpen = ref(false)
const isPreloader = ref(false)
const isDialogVisible = true

const { sendPost, sendGet } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const tariffList = ref([])
const currentBalance = ref()

const currentTariffId = ref(props.tariffId)

const fetch = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendGet('halyk/tariff/get-list', {
      id: props.id,
    })
  )

  if (requestStatus) tariffList.value = data.list

  isPreloader.value = false
}

fetch()

const close = () => {
  emit('close')
}

const confirmChangeTariff = async (confirm: boolean) => {
  if (!confirm) return

  const { requestStatus, data } = <RequestResult>(
    await sendPost('halyk/shop/change-tariff', {
      id: props.id,
      tariffId: currentTariffId.value,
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
          <VCardTitle>Смена тарифа</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText style="max-height: 70vh">
          <VRow>
            <VCol class="text-sm">
              <ul>
                <li class="text-info">
                  - При оплате на 3 месяца предоставляется скидка 10%.
                </li>
                <li class="text-info">
                  - При оплате на 6 месяцев скидка составляет 15%.
                </li>
                <li class="text-info">
                  - При оплате на 12 месяцев скидка составляет 20%.
                </li>
                <li>
                  Скидка действует на все тарифы, кроме тарифа "до 20 товаров".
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
                    v-for="(tariff, index) in tariffList.sort(
                      (a, b) => a.price - b.price,
                    )"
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
                        <span v-if="tariff.price > 0" class="text-sm">
                          {{ formatNumber(tariff.price) }} ₸
                        </span>
                        <span v-else class="text-sm text-success">
                          Бесплатно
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
            v-if="currentTariffId !== props.tariffId"
            variant="outlined"
            @click="isConfirmChangeTariffDialogOpen = true"
          >
            Сменить тариф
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
      additional-msg="Вы меняете тариф магазина"
      additional-color="warning"
      @confirm="confirmChangeTariff"
    />
    <InfoDialog
      v-else
      v-model:isDialogVisible="isConfirmChangeTariffDialogOpen"
      confirmation-msg="Чтобы сменить тариф магазина, нужно обратиться к менеджеру"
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
