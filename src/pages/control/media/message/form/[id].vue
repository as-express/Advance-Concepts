<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'

const {
  sendGet,
  sendPost,
} = senderRequest()

const formData = ref({
  id: null,
  type: 'success',
  text: '',
  status: true,
})

const currentRouter = useRouter()
const currentRoute = useRoute()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isSendForm = ref(false)
const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('control/media/message/get-by-id', { id: currentRoute.params.id })

  if (requestStatus) {
    const { entity } = data

    if (entity)
      formData.value = entity
    else
      entityNotFound.value = true
  }
  isPreloader.value = false
}

fetch()

const sendForm = async () => {
  isSendForm.value = true

  const { requestStatus } = <RequestResult> await sendPost('control/media/message/form', formData.value)
  if (requestStatus)
    await currentRouter.push('/control/media/message/')

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const getTitle = () => {
  return currentRoute.params.id === 'new' ? 'Добавить объявление' : 'Редактировать объявление'
}

const types = [
  {
    label: 'Позитивное',
    value: 'success',
  },
  {
    label: 'Информационное',
    value: 'info',
  },
  {
    label: 'Важное',
    value: 'warning',
  },
  {
    label: 'Критическое',
    value: 'error',
  },
]
</script>

<template>
  <VRow>
    <VCol
      v-if="!entityNotFound"
      cols="12"
      md="6"
      offset="md-3"
    >
      <VCard
        v-if="!isPreloader"
        :title="$t(getTitle())"
      >
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol
                cols="12"
                md="12"
              >
                <span>Тип</span>
                <VRadioGroup
                  v-model="formData.type"
                  inline
                >
                  <VRadio
                    v-for="radio in types"
                    :key="radio"
                    :label="radio.label"
                    :color="radio.value"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextarea
                  v-model="formData.text"
                  label="Объявление"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VSwitch
                  v-model="formData.status"
                  :label="formData.status ? 'Активен' : 'Неактивен'"
                  inset
                />
              </VCol>
              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn />
                <SubmitBtn :preloader="isSendForm" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
      <div
        v-else
        class="text-center pa-10"
      >
        <VProgressCircular
          indeterminate
          color="primary"
        />
      </div>
    </VCol>
    <VCol
      v-else
      cols="12"
    >
      <EntityNotFound />
    </VCol>
  </VRow>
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

<route lang="yaml">
meta:
  action: MessageForm
  subject: Message
  navActiveLink: control-media-message
</route>
