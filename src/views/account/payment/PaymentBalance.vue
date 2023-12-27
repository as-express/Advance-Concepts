<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { betweenValidator, requiredValidator } from '@validators'

interface Props {
  actionText: string
}
const params = defineProps<Props>()

const isDialogVisible = ref(false)

const {
  sendGet,
  sendPost,
} = senderRequest()

const preloader = ref(true)
const methods = ref([])
const paymentMethod = ref(null)
const sum = ref(null)

const fetch = async () => {
  preloader.value = true

  const res = <RequestResult> await sendGet('payment-method/get-active-list', {})
  if (res.requestStatus) {
    const { list } = res.data

    methods.value = list
  }
  preloader.value = false
}

fetch()

const refVForm = ref<VForm>()

const paymentInit = async () => {
  const res = <RequestResult> await sendPost('payment/init', { sum: sum.value, type: paymentMethod.value })
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        return paymentInit()
    })
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    width="500"
  >
    <!-- Activator -->
    <template #activator="{ props }">
      <VBtn
        variant="text"
        size="x-small"
        class="pr-0 pl-0"
        v-bind="props"
      >
        {{ params.actionText }}
      </VBtn>
    </template>

    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogVisible = !isDialogVisible" />

    <!-- Dialog Content -->
    <VCard :title="$t('Пополнение баланса')">
      <VCardText>
        <VForm
          ref="refVForm"
          @submit.prevent="onSubmit"
        >
          <p>Укажите сумму пополнения:</p>
          <VTextField
            v-model.number="sum"
            type="number"
            :label="$t('Сумма пополнения')"
            :rules="[requiredValidator, betweenValidator(sum, 100, 10000000)]"
          />

          <p class="mt-6">
            Выберите способ оплаты:
          </p>
          <VRadioGroup
            v-model="paymentMethod"
            class="custom-radio-options mt-4"
          >
            <div
              v-for="(method, index) in methods"
              :key="index"
              class="custom-option d-flex"
              :class="paymentMethod === method.type ? 'active' : ''"
              @click="paymentMethod = method.type"
            >
              <VRadio
                inline
                :value="method.type"
                class="mt-n4"
              />
              <div class="w-100">
                <div class="d-flex justify-space-between">
                  <h5 class="text-base font-weight-medium">
                    {{ method.name }}
                  </h5>
                  <div
                    v-if="method.recommended"
                    class="text-sm text-success"
                  >
                    Рекомендуем
                  </div>
                </div>
                <span class="text-sm text-disabled">{{ method.description }}</span>
              </div>
            </div>
          </VRadioGroup>
          <div class="d-flex justify-end mt-4">
            <VBtn type="submit">
              Продолжить
            </VBtn>
          </div>
        </VForm>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.custom-radio-options {
  .v-selection-control-group {
    inline-size: 100%;
  }
}

.custom-option {
  padding: 1rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>

