<script lang="ts" setup>
import FormAssistant from '@/views/help/assistant/FormAssistant.vue'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'

const {
  sendGet,
} = senderRequest()

const preloader = ref(true)
const integrationTypeId = ref('kp')

const types = ref([])

const fetchIntegrationTypes = async () => {
  preloader.value = true

  const res = <RequestResult> await sendGet('integration-type/get-active-list', {})
  if (res.requestStatus) {
    const { list } = res.data

    types.value = list
  }
  preloader.value = false
}

fetchIntegrationTypes()

const router = useRouter()

const next = () => {
  let nextRoute = 'kaspi-shop'
  if (integrationTypeId.value === '1c')
    nextRoute = '1c'
  else if (integrationTypeId.value === 'c')
    nextRoute = 'contractor'

  router.push(`/trade/integration/${nextRoute}/form/new`)
}
</script>

<template>
  <VRow>
    <VCol
      cols="12"
      md="5"
      offset="md-2"
    >
      <VCard title="Добавить интеграцию">
        <VCardText>
          <VForm @submit.prevent="() => {}">
            <VRow>
              <VCol cols="12">
                <VRadioGroup
                  v-model="integrationTypeId"
                  class="custom-radio-options cursor-pointer"
                >
                  <div
                    v-for="(item, index) in types"
                    :key="index"
                    class="custom-option d-flex"
                    :class="integrationTypeId === item.id ? 'active' : ''"
                    @click="integrationTypeId = item.id"
                  >
                    <VRadio
                      inline
                      :value="item.id"
                      class="mt-n4"
                    />
                    <div class="w-100">
                      <div class="d-flex justify-space-between">
                        <h5 class="text-base font-weight-medium">
                          {{ item.name }}
                        </h5>
                        <div
                          v-if="item.popular"
                          class="text-sm text-success"
                        >
                          Популярное
                        </div>
                      </div>
                      <div class="text-sm mt-1">
                        {{ item.description }}
                      </div>
                    </div>
                  </div>
                </VRadioGroup>
              </VCol>
              <VCol
                cols="12"
                class="d-flex gap-4 justify-end"
              >
                <VBtn
                  type="submit"
                  append-icon="tabler-arrow-right"
                  @click="next"
                >
                  Далее
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>
    </VCol>
    <VCol
      cols="12"
      md="3"
    >
      <FormAssistant class="mt-4" />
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
  padding: 1rem;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));

  &.active {
    border-color: rgb(var(--v-theme-primary));
  }
}
</style>
