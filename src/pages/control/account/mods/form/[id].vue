<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { requiredValidator } from '@validators'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import BackFormBtn from '@/views/components/ui/buttons/BackFormBtn.vue'
import SwitchEditable from '@/views/components/editable/SwitchEditable.vue'
import InputEditable from '@/views/components/editable/InputEditable.vue'

const {
  sendGet,
} = senderRequest()

const formData = ref({
  id: null,
  name: '',
  type: null,
  option: [],
})

const currentRoute = useRoute()

const isPreloader = ref(false)
const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('control/mod/get-by-id', { id: currentRoute.params.id })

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

const getTitle = () => {
  return currentRoute.params.id === 'new' ? 'Добавить модуль' : 'Редактировать модуль'
}
</script>

<template>
  <VRow>
    <VCol
      v-if="!entityNotFound"
      cols="12"
      md="12"
    >
      <VCard
        v-if="!isPreloader"
        :title="$t(getTitle())"
      >
        <VCardText>
          <VAlert class="text-warning mb-8">
            Изменения не требуют отправки формы
          </VAlert>

          <VRow>
            <VCol
              cols="12"
              md="12"
            >
              <VTextField
                v-model="formData.name"
                :rules="[requiredValidator]"
                label="Имя"
                disabled
              />
            </VCol>
            <VCol cols="12">
              <VDivider class="mt-2 mb-2" />
            </VCol>
            <VCol
              cols="12"
            >
              <div class="d-flex align-center">
                <VIcon
                  size="32"
                  class="mr-2"
                  icon="tabler-lock"
                />
                <div>
                  <div class="font-weight-bold">
                    Опции
                  </div>
                </div>
              </div>
              <VTable class="mt-6 border border-b-0">
                <thead>
                  <tr>
                    <th style="width:20%;">
                      ID
                    </th>
                    <th style="width:25%;">
                      Название
                    </th>
                    <th style="width:20%;">
                      Порядок
                    </th>
                    <th
                      v-if="formData.type !== 'CONTROL'"
                      style="width:25%;"
                    >
                      Давать при регистрации
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(option, optionIndex) in formData.options"
                    :key="optionIndex"
                  >
                    <td>{{ option.id }}</td>
                    <td>
                      <InputEditable
                        v-model:value="option.name"
                        format="text"
                        field="name"
                        api="mod-option/update-field"
                        :payload="{ id: option.id }"
                      />
                    </td>
                    <td>
                      <InputEditable
                        v-model:value.number="option.weight"
                        format="number"
                        field="weight"
                        api="mod-option/update-field"
                        :payload="{ id: option.id }"
                      />
                    </td>
                    <td v-if="formData.type !== 'CONTROL'">
                      <SwitchEditable
                        type="switch"
                        field="addAtRegister"
                        api="mod-option/update-field"
                        :value="option.addAtRegister"
                        :payload="{ id: option.id }"
                      />
                    </td>
                  </tr>
                </tbody>
              </VTable>
            </VCol>
          </VRow>
          <VRow>
            <VCol
              cols="12"
              class="d-flex justify-space-between"
            >
              <BackFormBtn />
            </VCol>
          </VRow>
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
  action: ModForm
  subject: Mod
  navActiveLink: control-account-mods
</route>
