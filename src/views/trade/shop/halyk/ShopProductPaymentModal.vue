<script lang="ts" setup>
import { ref } from 'vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import senderRequest, { RequestResult } from '@/shared/request'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import { HalykPaymentType } from '@/shared/halyk'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

interface Props {
  productId: string | null
  productName: string | null
  shopId: number | null
  paymentType: HalykPaymentType | null
  installmentOrLoanPeriod: number | null
}

const isDialogVisible = ref(true)
const selectedOption = ref<HalykPaymentType | null>(props.paymentType)
const selectedTerm = ref<number | null>(props.installmentOrLoanPeriod || 6)
const isPreloader = ref(false)

interface Emit {
  (e: 'close'): void
  (
    e: 'update',
    paymentTypeVar: HalykPaymentType,
    installmentOrLoanPeriodVar: number,
    productId: string,
  ): void
}

const close = () => {
  emit('close')
}

const { sendPost } = senderRequest()

const save = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult>(
    await sendPost('halyk/shop/product/update', {
      shopId: props.shopId,
      productId: props.productId,
      paymentType: selectedOption.value,
      installmentOrLoanPeriod: selectedTerm.value,
    })
  )

  if (requestStatus) {
    emit('update', selectedOption.value!, selectedTerm.value!, props.productId!)
    emit('close')
  }

  isPreloader.value = false
}
</script>

<template>
  <VDialog v-model="isDialogVisible" scrollable persistent max-width="800">
    <DialogCloseBtn @click="close" />

    <VCard class="pa-4">
      <VCardItem class="pb-5">
        <VCardTitle id="monitoring_setting"
          >Настройка мониторинга {{ props.productName }}</VCardTitle
        >
      </VCardItem>
      <VTabs v-model="selectedOption" fixed-tabs>
        <VTab :value="HalykPaymentType.CART">Карта</VTab>
        <VTab :value="HalykPaymentType.LOAN">Рассрочка</VTab>
        <VTab :value="HalykPaymentType.CREDIT">Кредит</VTab>
      </VTabs>
      <VWindow v-model="selectedOption">
        <VWindowItem :value="HalykPaymentType.CART">
          <VCardText
            >При выборе картой, бот будет конкурировать с продавцами в секции
            "Картой или бонусами"</VCardText
          >
          <!-- <VBtn color="primary" @click="save" class="mt-4">Сохранить</VBtn> -->
        </VWindowItem>

        <VWindowItem :value="HalykPaymentType.LOAN" class="pt-4">
          <div>
            <VBtn
              :color="selectedTerm === 3 ? 'info' : 'secondary'"
              :variant="selectedTerm === 3 ? 'outlined' : ''"
              @click="selectedTerm = 3"
            >
              3 месяца
            </VBtn>
            <VBtn
              :color="selectedTerm === 6 ? 'info' : 'secondary'"
              :variant="selectedTerm === 6 ? 'outlined' : ''"
              @click="selectedTerm = 6"
            >
              6 месяцев
            </VBtn>
            <VBtn
              :color="selectedTerm === 12 ? 'info' : 'secondary'"
              :variant="selectedTerm === 12 ? 'outlined' : ''"
              @click="selectedTerm = 12"
            >
              12 месяцев
            </VBtn>
            <VBtn
              :color="selectedTerm === 24 ? 'info' : 'secondary'"
              :variant="selectedTerm === 24 ? 'outlined' : ''"
              @click="selectedTerm = 24"
            >
              24 месяца
            </VBtn>
          </div>
          <!-- <VBtn color="primary" @click="save" class="mt-4">Сохранить</VBtn> -->
        </VWindowItem>

        <VWindowItem :value="HalykPaymentType.CREDIT" class="pt-4">
          <div>
            <VBtn
              :color="selectedTerm === 6 ? 'info' : 'secondary'"
              :variant="selectedTerm === 6 ? 'outlined' : ''"
              @click="selectedTerm = 6"
            >
              6 месяцев
            </VBtn>
            <VBtn
              :color="selectedTerm === 12 ? 'info' : 'secondary'"
              :variant="selectedTerm === 12 ? 'outlined' : ''"
              @click="selectedTerm = 12"
            >
              12 месяцев
            </VBtn>
            <VBtn
              :color="selectedTerm === 18 ? 'info' : 'secondary'"
              :variant="selectedTerm === 18 ? 'outlined' : ''"
              @click="selectedTerm = 18"
            >
              18 месяцев
            </VBtn>
            <VBtn
              :color="selectedTerm === 24 ? 'info' : 'secondary'"
              :variant="selectedTerm === 24 ? 'outlined' : ''"
              @click="selectedTerm = 24"
            >
              24 месяца
            </VBtn>
            <VBtn
              :color="selectedTerm === 36 ? 'info' : 'secondary'"
              :variant="selectedTerm === 36 ? 'outlined' : ''"
              @click="selectedTerm = 36"
            >
              36 месяцев
            </VBtn>
            <VBtn
              :color="selectedTerm === 48 ? 'info' : 'secondary'"
              :variant="selectedTerm === 48 ? 'outlined' : ''"
              @click="selectedTerm = 48"
            >
              48 месяцев
            </VBtn>
            <VBtn
              :color="selectedTerm === 60 ? 'info' : 'secondary'"
              :variant="selectedTerm === 60 ? 'outlined' : ''"
              @click="selectedTerm = 60"
            >
              60 месяцев
            </VBtn>
          </div>
        </VWindowItem>
      </VWindow>
      <div class="mt-10 www">
        <SubmitBtn
          @click="save"
          block
          :preloader="isPreloader"
          btn-text="Сохранить"
        />
      </div>
    </VCard>
  </VDialog>
</template>

<style scoped>
.www {
  max-width: 200px;
}

.monitoring_setting {
  margin: 0 !important;
  padding: 0 !important;
}
</style>
