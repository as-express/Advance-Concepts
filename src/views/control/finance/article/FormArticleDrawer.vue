<script setup lang="ts">
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import type { VForm } from 'vuetify/components'
import { transactionTypes } from '@/views/control/finance/consts'

import { requiredValidator } from '@validators'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'

interface Props {
  isDrawerOpen: boolean
  id: number
}

interface Emit {
  (e: 'update:isDrawerOpen', value: boolean): void
  (e: 'update:id', value: number): void
  (e: 'data', value: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const {
  sendGet,
} = senderRequest()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const empty = {
  id: null,
  name: '',
  type: 'coming',
  code: '',
  basePrice: null,
}

const formData = ref(empty)

const fetchEntity = async () => {
  isPreloader.value = true

  const res = <RequestResult> await sendGet('transaction-article/get-by-id', {
    id: props.id,
  })

  if (res.requestStatus)
    formData.value = res.data.entity

  isPreloader.value = false
}

watch(() => props.id, (newValue, oldValue) => {
  if (newValue !== 0) {
    fetchEntity()
  }
  else {
    formData.value = empty
    refForm.value?.reset()
    refForm.value?.resetValidation()
  }
})

const closeNavigationDrawer = () => {
  emit('update:isDrawerOpen', false)
  emit('update:id', 0)

  formData.value.id = null
  nextTick(() => {
    refForm.value?.reset()
    refForm.value?.resetValidation()
  })
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid) {
      emit('data', formData.value)
      emit('update:isDrawerOpen', false)
      emit('update:id', 0)
      formData.value = empty
      nextTick(() => {
        refForm.value?.reset()
        refForm.value?.resetValidation()
      })
    }
  })
}

const handleDrawerModelValueUpdate = (val: boolean) => {
  emit('update:isDrawerOpen', val)
}
</script>

<template>
  <VNavigationDrawer
    temporary
    :width="400"
    location="end"
    class="scrollable-content"
    :model-value="props.isDrawerOpen"
    @update:model-value="handleDrawerModelValueUpdate"
  >
    <div v-if="!isPreloader">
      <div class="d-flex align-center pa-6 pb-1">
        <h6 class="text-h6">
          {{ $t(`${props.id === 0 ? 'Добавить' : 'Редактировать'} статью`) }}
        </h6>

        <VSpacer />
        <VBtn
          variant="tonal"
          color="default"
          icon
          size="32"
          class="rounded"
          @click="closeNavigationDrawer"
        >
          <VIcon
            size="18"
            icon="tabler-x"
          />
        </VBTn>
      </div>

      <PerfectScrollbar :options="{ wheelPropagation: false }">
        <VCard flat>
          <VCardText>
            <VForm
              ref="refForm"
              v-model="isFormValid"
              @submit.prevent="onSubmit"
            >
              <VRow>
                <VCol cols="12">
                  <label class="text-subtitle-2">Выберите тип:</label>
                  <VRadioGroup
                    v-model="formData.type"
                    inline
                  >
                    <VRadio
                      v-for="(type, key) in transactionTypes"
                      :key="key"
                      :label="$t(type.name)"
                      :value="type.value"
                    />
                  </VRadioGroup>
                </VCol>

                <VCol cols="12">
                  <VTextField
                    v-model="formData.name"
                    :rules="[requiredValidator]"
                    :label="$t('Название')"
                  />
                </VCol>

                <VCol cols="12">
                  <VTextField
                    v-model="formData.code"
                    :rules="[requiredValidator]"
                    :label="$t('Уникальный код')"
                  />
                </VCol>

                <VCol cols="12">
                  <VTextField
                    v-model.number="formData.basePrice"
                    :hint="$t('Укажите если цена не меняется')"
                    type="number"
                    :label="`Базовая цена')} ${$t('необязательно`"
                  />
                </VCol>

                <VCol cols="12">
                  <VBtn
                    type="submit"
                    class="me-3"
                  >
                    Отправить
                  </VBtn>
                  <VBtn
                    type="reset"
                    variant="tonal"
                    color="secondary"
                    @click="closeNavigationDrawer"
                  >
                    Отмена
                  </VBtn>
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
      </PerfectScrollbar>
    </div>
    <div
      v-else
      class="d-flex justify-center align-center h-100"
    >
      <VProgressCircular
        rounded
        indeterminate
        color="primary"
        :height="10"
        :model-value="75"
      />
    </div>
  </VNavigationDrawer>
</template>
