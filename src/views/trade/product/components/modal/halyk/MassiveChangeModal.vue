<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { requiredValidator } from '@validators'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const {
  sendPost,
} = senderRequest()

interface Props {
  shopId: number
}

const settings = ref({
  minPrice: {
    on: false,
    percent: 10,
    all: true,
    onlyPriceEdged: false,
    onlyNoPrice: false,
  },
  maxPrice: {
    on: false,
    percent: 20,
    all: true,
    onlyPriceEdged: false,
    onlyNoPrice: false,
  },
})

const refVForm = ref<VForm>()
const isPreloader = ref(false)
const isDialogVisible = true

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const close = () => {
  emit('close')
}

const sendForm = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendPost('halyk/shop/product/massive-change', {
    shopId: props.shopId,
    settings: settings.value,
  })

  if (requestStatus)
    emit('update')

  isPreloader.value = false
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        sendForm()
    })
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    persistent
    width="800"
  >
    <DialogCloseBtn @click="close" />

    <VCard :title="$t('pages.product.massive-changes')">
      <VForm
        ref="refVForm"
        @submit.prevent="onSubmit"
      >
        <VDivider class="mt-4" />
        <VCardText>
          <p class="text-warning">
            {{$t('pages.product.you-can-massive-change')}}
          </p>
          <div>
            <VCheckbox
              v-model="settings.minPrice.on"
              :disabled="isPreloader"
              color="success"
              :label="$t('pages.product.massive-autolower')"
            />
            <div
              v-if="settings.minPrice.on"
              class="ml-4 mt-2"
            >
              <p class="text-sm">
                {{$t('pages.product.massive-change-low-input-percent')}}                
              </p>
              <div
                class="d-inline-block"
                style="min-width: 200px;"
              >
                <VTextField
                  v-model.number="settings.minPrice.percent"
                  :disabled="isPreloader"
                  type="number"
                  append-inner-icon="tabler-percentage"
                  :rules="[requiredValidator]"
                  min="0"
                  oninput="validity.valid||(value='');"
                />
              </div>
              <VCheckbox
                v-model="settings.minPrice.all"
                :disabled="isPreloader || settings.minPrice.onlyPriceEdged"
                :label="$t('pages.product.use-only-minprice-exist')"
              />
              <VCheckbox
                v-model="settings.minPrice.onlyPriceEdged"
                :disabled="isPreloader || settings.minPrice.all"
                :label="$t('pages.product.use-only-minprice-reach')"
              />
              <VCheckbox
                v-model="settings.minPrice.onlyNoPrice"
                :disabled="isPreloader || settings.minPrice.all || settings.minPrice.onlyPriceEdged"
                label="Применить только для товаров, где не указана минимальная цена"
              />
            </div>
          </div>
          <VDivider class="mt-2 mb-2" />
          <div>
            <VCheckbox
              v-model="settings.maxPrice.on"
              :disabled="isPreloader"
              color="success"
              :label="$t('pages.product.use-autoup-and-max')"
              />

            <div
              v-if="settings.maxPrice.on"
              class="ml-4 mt-2"
            >
              <p class="text-sm">
                <!-- massive-change-low-input-percent -->
                {{ $t('pages.product.massive-change-up-input-percent') }}
              </p>
              <div
                class="d-inline-block"
                style="min-width: 200px;"
              >
                <VTextField
                  v-model.number="settings.maxPrice.percent"
                  :disabled="isPreloader"
                  type="number"
                  min="0"
                  oninput="validity.valid||(value='');"
                  append-inner-icon="tabler-percentage"
                  :rules="[requiredValidator]"
                />
              </div>
              <VCheckbox
                v-model="settings.maxPrice.all"
                :disabled="isPreloader || settings.maxPrice.onlyPriceEdged"
                :label="$t('pages.product.use-only-maxprice-exist')"
              />
              <VCheckbox
                v-model="settings.maxPrice.onlyPriceEdged"
                :disabled="isPreloader || settings.maxPrice.all"
                :label="$t('pages.product.use-only-maxprice-reach')"
              />
              <VCheckbox
                v-model="settings.maxPrice.onlyNoPrice"
                :disabled="isPreloader || settings.maxPrice.all || settings.maxPrice.onlyPriceEdged"
                label="Применить только для товаров, где не указана максимальная цена"
              />
            </div>
          </div>
        </VCardText>
        <VDivider />

        <VCardText
          class="d-flex justify-end align-center flex-wrap gap-3 pt-5"
        >
          <SubmitBtn
            color="success"
            :preloader="isPreloader"
            :disabled="!settings.minPrice.on && !settings.maxPrice.on"
            btn-text="Применить"
          />
        </VCardText>
      </VForm>
    </VCard>
  </VDialog>
</template>
