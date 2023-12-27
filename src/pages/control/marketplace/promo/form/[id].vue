<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import AppDateTimePicker from '@core/components/AppDateTimePicker.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const {
  sendGet,
  sendPost,
} = senderRequest()

const formData = ref({
  id: null,
  shopTypeId: 'kaspi',
  name: '',
  type: 'installment',
  subType: 12,
  start: null,
  end: null,
  status: true,
  category: [],
})

const dateRange = ref()

const router = useRouter()
const route = useRoute()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (route.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('marketplace-promo/get-by-id', { id: route.params.id })

  if (requestStatus) {
    const { entity } = data

    if (entity) {
      formData.value = entity
      dateRange.value = `${entity.start.split('T')[0]} to ${entity.end.split('T')[0]}`
    }

    else { entityNotFound.value = true }
  }
  isPreloader.value = false
}

fetch()

const sendForm = async () => {
  isPreloader.value = true

  const dateSplit = dateRange.value.trim().split('to')
  const res = <RequestResult> await sendPost('marketplace-promo/form', { ...formData.value, start: dateSplit[0], end: dateSplit[1] })
  if (res.requestStatus)
    await router.push('/control/marketplace/promo/')

  isPreloader.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const getTitle = () => {
  return route.params.id === 'new' ? 'Добавить акцию' : 'Редактировать акцию'
}

const marketplace = [
  {
    label: 'KASPI',
    value: 'kaspi',
  },
]

const type = [
  {
    label: 'Рассрочка',
    value: 'installment',
  },
  {
    label: 'Бонусы',
    value: 'bonus',
  },
]

const subType = [
  {
    label: '6 месяцев',
    value: 6,
  },
  {
    label: '12 месяцев',
    value: 12,
  },
  {
    label: '24 месяца',
    value: 24,
  },
]

const subTypeBonus = [
  {
    label: '5%',
    value: 5,
  },
  {
    label: '10%',
    value: 10,
  },
  {
    label: '15%',
    value: 15,
  },
  {
    label: '20%',
    value: 20,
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
                <span>Маркетплейс</span>
                <VRadioGroup
                  v-model="formData.shopTypeId"
                  inline
                >
                  <VRadio
                    v-for="radio in marketplace"
                    :key="radio"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.name"
                  label="Название"
                  :rules="[requiredValidator]"
                />
              </VCol>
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
                    v-for="radio in type"
                    :key="radio"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                v-if="formData.type === 'installment'"
                cols="12"
                md="12"
              >
                <span>Срок</span>
                <VRadioGroup
                  v-model="formData.subType"
                  inline
                >
                  <VRadio
                    v-for="radio in subType"
                    :key="radio"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol
                v-else
                cols="12"
                md="12"
              >
                <span>Процент бонусов</span>
                <VRadioGroup
                  v-model="formData.subType"
                  inline
                >
                  <VRadio
                    v-for="radio in subTypeBonus"
                    :key="radio"
                    :label="radio.label"
                    :value="radio.value"
                  />
                </VRadioGroup>
              </VCol>
              <VCol cols="12">
                <AppDateTimePicker
                  v-model="dateRange"
                  label="Дата проведения"
                  :config="{ mode: 'range' }"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <div class="mb-1">
                  Категории
                </div>
                <div
                  v-for="(category, key) in formData.category"
                  :key="key"
                  class="d-flex align-center"
                >
                  <VCheckbox v-model="formData.category[key].promoCategory" /> {{ category.categoryName }}
                </div>
              </VCol>
              <VCol
                cols="12"
                class="d-flex justify-space-between"
              >
                <BackFormBtn />
                <SubmitBtn :preloader="isPreloader" />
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
  action: MarketplacePromoForm
  subject: Marketplace
</route>
