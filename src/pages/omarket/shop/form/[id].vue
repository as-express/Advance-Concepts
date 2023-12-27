<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { emailValidator, lengthValidator, requiredValidator } from '@validators'
import FormAssistant from '@/views/help/assistant/FormAssistant.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import SearchListOrWriteValue from '@/views/components/editable/SearchListOrWriteValue.vue'

const currentRouter = useRouter()
const currentRoute = useRoute()

const formData = ref({
  id: null,
  identifier: null,
})

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const {
  sendPost,
  sendGet,
} = senderRequest()

const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('shop/get-by-id', { id: currentRoute.params.id }, 'omarket')

  if (requestStatus) {
    const { entity } = data

    if (entity)
      formData.value.id = entity.id

    else entityNotFound.value = true
  }
  isPreloader.value = false
}

fetch()

const sendForm = async () => {
  isPreloader.value = true

  const { requestStatus } = <RequestResult> await sendPost('shop-owner/form', formData.value, 'omarket')

  if (requestStatus) {
    console.log('ДОБАВЛЕН')

    return currentRouter.push('/omarket/shop/')
  }

  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}
</script>

<template>
  <VRow v-if="!entityNotFound">
    <VCol
      cols="12"
      md="6"
      offset="md-3"
    >
      <VCard title="OMARKET магазин">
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
                <VRow>
                  <VCol
                    cols="12"
                    md="12"
                  >
                    <VTextField
                      v-model="formData.identifier"
                      label="Идентификатор"
                      hint="Скопируйте идентификатор из ссылки на магазин OMARKET"
                      persistent-hint
                      :rules="[requiredValidator]"
                    />
                  </VCol>
                </VRow>
              </VCol>
              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn :back-url="{ name: 'omarket-shop', params: { type: 'kaspi' } }" />
                <SubmitBtn :preloader="isPreloader" />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
  <VRow v-else>
    <VCol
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
  action: OmarketShopForm
  subject: OmarketShop
</route>

