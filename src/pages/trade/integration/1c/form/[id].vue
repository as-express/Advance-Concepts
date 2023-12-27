<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { emailValidator, requiredValidator } from '@validators'
import UploadFile from '@/views/components/file/UploadFile.vue'
import DropZone from '@/views/components/file/DropZone.vue'

const formData = ref({
  integrationTypeId: 'kp',
  config: {
  },
})

const filePrice = ref()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)

const {
  sendPostFormData,
} = senderRequest()

const sendForm = async () => {
  const res = <RequestResult> await sendPostFormData('integration/form', { integrationTypeId: 'c', file: filePrice.value })
  if (res.requestStatus) {

  }
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const fields = ref([
  {
    name: 'Название товара',
  },
  {
    name: 'Цена',
  },
  {
    name: 'Опт.цена',
  },
  {
    name: 'Мин.цена',
  },
  {
    name: 'Предзаказ',
  },
])

const fileDropped = (file: File) => {
  console.log(file)
  filePrice.value = file
}
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="8"
    >
      <VCard :title="'Прайс поставщика'">
        <VCardText>
          <VForm
            ref="refForm"
            v-model="isFormValid"
            @submit.prevent="onSubmit"
          >
            <VRow>
              <VCol cols="12">
                <DropZone @file-dropped="fileDropped" />
              </VCol>
              <VCol cols="12">
                <div class="d-flex flex-wrap gap-2">
                  <VBtn
                    v-for="(item, index) in fields"
                    :key="index"
                    size="x-small"
                    variant="tonal"
                    :color="item.active ? `primary` : `secondary`"
                  >
                    {{ item.name }}
                  </VBtn>
                </div>
              </VCol>
              <VCol cols="12">
              </VCol>
              <VCol
                cols="12"
                class="text-right"
              >
                <VBtn
                  type="submit"
                  append-icon="tabler-arrow-right"
                  @click="sendForm"
                >
                  Далее
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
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
  action: KaspiShopForm
  subject: KaspiShop
</route>
