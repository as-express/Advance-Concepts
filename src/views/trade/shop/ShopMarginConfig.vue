<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import { MARGIN_ITEMS } from '@/views/trade/shop/consts'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { marginTypeValidator, requiredValidator } from '@validators'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const props = defineProps<Props>()

const {
  sendPost,
} = senderRequest()

const isSendForm = ref(false)
const isFormValid = ref(false)
const refForm = ref<VForm>()
interface Props {
  type: string
  id: number
  useMargin: boolean
  margin: number
  marginType: string
  alwaysEnable?: boolean
}
const useMargin = ref(props.useMargin)
const marginType = ref(props.marginType)
const margin = ref(props.margin)

const sendForm = async () => {
  isSendForm.value = true

  const api = props.type === 'shop' ? 'shop/update-margin' : 'leftover/update-margin'

  const { requestStatus } = <RequestResult> await sendPost(api, {
    id: props.id,
    margin: margin.value,
    marginType: marginType.value,
  })

  if (requestStatus) {

  }

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const disable = async (value: boolean) => {
  return sendPost('shop/update-field', { id: props.id, field: 'useMargin', useMargin: value })
}

watch(useMargin, () => {
  if (!useMargin.value)
    disable(useMargin.value)
})
</script>

<template>
  <VCardText class="border-t">
    <div class="d-flex align-center gap-4 mt-n2">
      <div class="font-weight-semibold">
        Настройка маржинальности
      </div>
      <VSwitch
        v-if="!props.alwaysEnable"
        v-model="useMargin"
        color="success"
      />
    </div>
    <p
      v-if="props.type === 'shop'"
      class="text-sm pt-2 text-secondary"
    >
      Укажите настройки маржинальности и Вам будет достаточно указать лишь оптовую цену у товаров.<br>
      Минимальная цена будет изменяться автоматически с учетом комиссий KASPI, акций KASPI, минимальной маржи, стоимости доставки и т.д
    </p>
    <p
      v-else
      class="text-sm pt-2 text-warning"
    >
      Вы можете изменять настройки маржинальности для прайса без перезагрузки файла.<br>
      Достаточно изменить значение, чтобы цены и минимальные цены изменились с учётом новых настроек.
    </p>
    <div v-if="useMargin">
      <VForm
        ref="refForm"
        v-model="isFormValid"
        @submit.prevent="onSubmit"
      >
        <div class="text-sm text-secondary">
          Выберите тип маржинальности
        </div>
        <VRadioGroup
          v-model="marginType"
          class="mt-1"
          inline
        >
          <VRadio
            v-for="radio in MARGIN_ITEMS"
            :key="radio"
            :label="radio.label"
            :color="radio.color"
            :value="radio.value"
          />
        </VRadioGroup>
        <div
          style="max-width: 700px"
          class="mt-3 d-flex"
        >
          <VTextField
            v-model.number="margin"
            label="Значение"
            type="number"
            :rules="[requiredValidator, marginTypeValidator(marginType, margin)]"
          />
          <VBtn
            class="ml-2"
            variant="outlined"
            type="submit"
            :disabled="isSendForm"
          >
            <VProgressCircular
              v-if="isSendForm"
              indeterminate
              class="mr-2"
              size="small"
            />
            Сохранить
          </VBtn>
        </div>
      </VForm>
    </div>
    <div
      v-else
      class="text-warning text-sm"
    >
      На данный момент у магазина отключена настройка маржинальности
    </div>
  </VCardText>
</template>
