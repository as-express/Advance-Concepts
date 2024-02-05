<script setup lang="ts">
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import { VForm } from 'vuetify/components'

import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const {
  sendPost,
} = senderRequest()

interface Props {
  id: number
  isDrawerOpen: boolean
}

interface Emit {
  (e: 'update:isDrawerOpen', value: boolean): void
  (e: 'updateRows'): void
}

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const formData = ref({
  text: null,
  statusId: null,
})

const closeNavigationDrawer = () => {
  emit('update:isDrawerOpen', false)
  nextTick(() => {
    refForm.value?.reset()
    refForm.value?.resetValidation()
  })
}

const handleDrawerModelValueUpdate = (val: boolean) => {
  emit('update:isDrawerOpen', val)
}

const sendComment = async () => {
  isPreloader.value = true

  const { requestStatus } = <RequestResult> await sendPost('control/partner/create-comment', { selectedId: props.id, ...formData.value })

  if (requestStatus) {
    formData.value.text = null
    emit('update:isDrawerOpen', false)
    emit('updateRows')
  }
  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      return sendComment()
  })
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
          Добавить комментарий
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
                  <VTextarea
                    v-model="formData.text"
                    rows="3"
                    :rules="[requiredValidator]"
                    :label="$t('Комментарий')"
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
