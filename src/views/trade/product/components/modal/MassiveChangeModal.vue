<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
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

  const { requestStatus, data } = <RequestResult> await sendPost('shop/product/massive-change', {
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

    <VCard title="Массовые изменения">
      <VForm
        ref="refVForm"
        @submit.prevent="onSubmit"
      >
        <VDivider class="mt-4" />
        <VCardText>
          <p class="text-warning">
            Вы можете установить для всех товаров мин.цены и макс.цены.<br>Достаточно указать процент.
          </p>
          <div>
            <VCheckbox
              v-model="settings.minPrice.on"
              :disabled="isPreloader"
              color="success"
              label="Установить автоснижение и минимальные цены для всех товаров"
            />
            <div
              v-if="settings.minPrice.on"
              class="ml-4 mt-2"
            >
              <p class="text-sm">
                Введите в поле значение в процентах.<br>Например, текущая цена товара 5 000₸,  вы ввели значение 10%.<br>Тогда минимальная цена товара станет (5 000 - 10%) = 4 500₸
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
                :disabled="isPreloader || settings.minPrice.onlyPriceEdged || settings.minPrice.onlyNoPrice"
                label="Применить только для товаров, которые уже имеют минимальную цену"
              />
              <VCheckbox
                v-model="settings.minPrice.onlyPriceEdged"
                :disabled="isPreloader || settings.minPrice.all || settings.minPrice.onlyNoPrice"
                label="Применить только для товаров, где достигнута минимальная цена"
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
              label="Установить автоповышение и максимальные цены для всех товаров"
            />

            <div
              v-if="settings.maxPrice.on"
              class="ml-4 mt-2"
            >
              <p class="text-sm">
                Введите в поле ниже значение в процентах.<br>Например, текущая цена товара 5 000₸,  вы ввели значение 10%.<br>Тогда максимальная цена товара станет (5 000 + 10%) = 5 500₸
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
                :disabled="isPreloader || settings.maxPrice.onlyPriceEdged || settings.maxPrice.onlyNoPrice"
                label="Применить только для товаров, которые уже имеют максимальную цену"
              />
              <VCheckbox
                v-model="settings.maxPrice.onlyPriceEdged"
                :disabled="isPreloader || settings.maxPrice.all || settings.maxPrice.onlyNoPrice"
                label="Применить только для товаров, где достигнута максимальная цена"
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
