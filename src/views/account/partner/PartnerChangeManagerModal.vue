<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import { betweenValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import TableAvatar from '@/views/components/table/TableAvatar.vue'

interface Props {
  id: number
}
const props = defineProps<Props>()

const emit = defineEmits<Emit>()

interface Emit {
  (e: 'close'): void
  (e: 'updateRows'): void
}

const isDialogVisible = ref(true)
const isPreloader = ref(true)
const isPreloaderForm = ref(false)

const {
  sendGet,
  sendPost,
} = senderRequest()

const selectedManagerId = ref(null)
const managerList = ref([])

const fetchList = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('/control/user/manager/get-list', {})
  if (requestStatus) {
    const { list } = data

    if (list)
      managerList.value = list
  }
  isPreloader.value = false
}

fetchList()

const close = () => {
  emit('close')
}

const refVForm = ref<VForm>()

const sendForm = async () => {
  isPreloaderForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('control/partner/manager/change', {
    managerId: selectedManagerId.value,
    id: props.id,
  })

  if (requestStatus) {
    emit('updateRows')
    close()
  }

  isPreloaderForm.value = false
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        return sendForm()
    })
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    scrollable
    persistent
    max-width="400"
  >
    <DialogCloseBtn @click="close" />
    <VForm
      ref="refVForm"
      @submit.prevent="onSubmit"
    >
      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle>Индивидуальный менеджер</VCardTitle>
        </VCardItem>

        <VDivider />
        <VCardText>
          <VRow v-if="!isPreloader">
            <VCol cols="12">
              <p>Выберите менеджера для партнера</p>
              <VRadioGroup
                v-model="selectedManagerId"
                class="custom-radio-options"
                :rules="[requiredValidator]"
              >
                <div
                  v-for="(manager, index) in managerList"
                  :key="index"
                  class="custom-option d-flex align-center"
                  :class="selectedManagerId === manager.id ? 'active' : ''"
                  @click="selectedManagerId = manager.id"
                >
                  <VRadio
                    inline
                    :value="manager.id"
                  />
                  <div class="w-100">
                    <div
                      class="d-flex align-center text-sm"
                    >
                      <TableAvatar :img="manager.avatar" />
                      <div>
                        <div>{{ manager.name }}</div>
                        <div class="text-caption text-disabled">
                          +7 {{ manager.phone }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </VRadioGroup>
            </VCol>
          </VRow>
          <PreloaderCircular
            v-else
            class="pa-4"
          />
        </VCardText>

        <VDivider />

        <VCardText
          v-if="!isPreloader"
          class="d-flex justify-end flex-wrap gap-3 pt-5"
        >
          <SubmitBtn
            btn-text="Отправить"
            :preloader="isPreloaderForm"
          />
          <VBtn
            color="secondary"
            variant="tonal"
            @click="close"
          >
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VForm>
  </VDialog>
</template>

<style lang="scss" scoped>
.custom-radio-options {
  .v-selection-control-group {
    inline-size: 100%;
  }
}

.custom-option {
  cursor: pointer;
  padding: 1rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>
