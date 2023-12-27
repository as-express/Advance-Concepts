<script setup lang="ts">
import FinanceList from '@/views/finance/components/FinanceList.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import formatUtils from '@/plugins/format.utils'
import AppDateTimePicker from '@core/components/AppDateTimePicker.vue'
import FormFinanceTransactionModal from '@/views/finance/form/FormFinanceTransactionModal.vue'

const { formatNumber } = formatUtils()

const {
  sendGet,
} = senderRequest()

const expenseList = ref([])
const walletList = ref({})
const comingList = ref([])

const isFinanceTransactionModal = ref(false)

const fetchFinance = async () => {
  const { requestStatus, data } = <RequestResult> await sendGet('finance/get-list', {})
  if (!requestStatus)
    return

  console.log(data)

  const { expense, wallets, coming } = data

  expenseList.value = expense
  walletList.value = wallets
  comingList.value = coming
}

const initTransactionFromId = ref()
const initTransactionToId = ref()

const initTransaction = ({ fromId, toId }: { fromId: number; toId: number }) => {
  initTransactionFromId.value = fromId
  initTransactionToId.value = toId
  isFinanceTransactionModal.value = true
}

fetchFinance()
</script>

<template>
  <div>
    <VRow>
      <VCol cols="12">
        <VCard>
          <!-- 👉 Filters -->
          <div class="d-flex flex-wrap gap-4 pa-3 align-center">
            <div class="v-card-title">
              Финансы
            </div>
            <VSpacer />
            <VResponsive max-width="350">
              <AppDateTimePicker
                v-model="dateRange"
                :config="{ mode: 'range' }"
              />
            </VResponsive>
          </div>
        </VCard>
      </VCol>
      <VCol
        cols="12"
        md="12"
      >
        <h2 class="mb-3 d-flex justify-space-between">
          Доходы <span class="text-success">{{ formatNumber(comingList.totalBalance) }} ₸</span>
        </h2>
        <FinanceList
          drag
          :items="comingList.items"
          group="coming"
          @init-transaction="initTransaction"
        />
      </VCol>
      <VCol
        cols="12"
        md="12"
      >
        <h2 class="mb-3 d-flex justify-space-between">
          Счета <span class="text-success">{{ formatNumber(walletList.totalBalance) }} ₸</span>
        </h2>
        <FinanceList
          drag
          :items="walletList.items"
          group="wallet"
          @init-transaction="initTransaction"
        />
      </VCol>
      <VCol
        cols="12"
        md="12"
      >
        <h2 class="mb-3 d-flex justify-space-between">
          Расходы <span class="text-warning">{{ formatNumber(expenseList.totalBalance) }} ₸</span>
        </h2>
        <FinanceList
          :drag="false"
          :items="expenseList.items"
          group="expense"
          @init-transaction="initTransaction"
        />
      </VCol>
    </VRow>
    <FormFinanceTransactionModal
      v-if="isFinanceTransactionModal"
      :from-id="initTransactionFromId"
      :to-id="initTransactionToId"
      @close="isFinanceTransactionModal = false"
      @update="fetchFinance"
    />
  </div>
</template>

<route lang="yaml">
meta:
  action: FinanceForm
  subject: Finance
</route>
