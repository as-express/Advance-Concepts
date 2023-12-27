<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import IconPicker from '@/views/components/ui/icons/IconPicker.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'

const {
  sendGet,
  sendPost,
} = senderRequest()

const currentRouter = useRouter()
const currentRoute = useRoute()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isSendForm = ref(false)
const entityNotFound = ref(false)

const paramId = currentRoute.params.id
const isNew = paramId.includes('new')

// const type = paramId.toString().split('-')

const getType = (value: string) => {
  return value.split('-')[1]
}

const empty = {
  id: null,
  partnerId: 10,
  type: getType(paramId.toString()),
  name: null,
  icon: 'tabler-brand-mastercard',
  color: '#A52A2A',
}

const formData = ref(empty)

const fetch = async () => {
  isPreloader.value = true
  if (isNew) {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('finance/get-by-id', { id: currentRoute.params.id })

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

  const { requestStatus } = <RequestResult> await sendPost('finance/form', formData.value)
  if (requestStatus)
    await currentRouter.push('/finance/')

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const getTitle = () => {
  let title = 'статью дохода'
  if (paramId.includes('wallet'))
    title = 'счет'
  if (paramId.includes('expense'))
    title = 'статью расхода'

  return `${isNew ? 'Добавить' : 'Редактировать'} ${title}`
}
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
              <VCol cols="12">
                <div class="d-flex flex-column align-center">
                  <label class="mb-2">Выберите иконку</label>
                  <IconPicker
                    v-model:icon="formData.icon"
                    v-model:color="formData.color"
                    :color="formData.color ? formData.color : `primary`"
                  />
                </div>
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model="formData.name"
                  :rules="[requiredValidator]"
                  :label="$t('Название')"
                />
              </VCol>

              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn />
                <SubmitBtn />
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
  action: FinanceForm
  subject: Finance
  navActiveLink: finance
</route>
