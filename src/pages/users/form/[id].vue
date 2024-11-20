<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { emailValidator, phoneValidator, requiredValidator } from '@validators'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import EntityNotFound from '@/views/components/ui/view/EntityNotFound.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import { getUserData } from '@/app/router/utils'
import BackFormBtn from "@/views/components/ui/buttons/BackFormBtn.vue";

const {
  sendGet,
  sendPost,
} = senderRequest()

const formData = ref({
  id: null,
  role: null,
  name: '',
  position: '',
  email: '',
  phone: '',
  password: null,
  status: true,
})

const currentRouter = useRouter()
const currentRoute = useRoute()

const isFormValid = ref(false)
const refForm = ref<VForm>()

const isPreloader = ref(false)
const isPreloaderMods = ref(false)
const isSendForm = ref(false)
const entityNotFound = ref(false)

const fetch = async () => {
  isPreloader.value = true
  if (currentRoute.params.id === 'new') {
    isPreloader.value = false

    return
  }
  const { requestStatus, data } = <RequestResult> await sendGet('user/get-by-id', { id: currentRoute.params.id })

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

const modList = ref([])

const sendForm = async () => {
  isSendForm.value = true

  const res = <RequestResult> await sendPost('user/form', { ...formData.value, modules: modList.value })
  if (res.requestStatus)
    await currentRouter.push('/users')

  isSendForm.value = false
}

const onSubmit = () => {
  refForm.value?.validate().then(async ({ valid }) => {
    if (valid)
      await sendForm()
  })
}

const getTitle = () => {
  return currentRoute.params.id === 'new' ? 'Добавить сотрудника' : 'Редактировать сотрудника'
}

const fetchMods = async () => {
  isPreloaderMods.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('mod/get-list-for-employee', {
    id: currentRoute.params.id !== 'new' ? currentRoute.params.id : 0,
  })

  if (requestStatus) {
    const { list } = data
    if (list)
      modList.value = list
  }
  isPreloaderMods.value = false
}

const userData = getUserData()

const roles = [
  {
    label: 'Менеджер',
    value: 'MANAGER',
  },
  {
    label: 'Администратор',
    value: 'ADMIN',
  },
]

fetchMods()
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
                <div class="d-flex align-center">
                  <VIcon
                    size="32"
                    class="mr-2"
                    icon="tabler-user"
                  />
                  <div>
                    <div class="font-weight-bold">
                      Данные сотрудника
                    </div>
                    <span class="mt-1 text-sm text-primary">
                      Заполните поля ниже
                    </span>
                  </div>
                </div>
              </VCol>
              <VCol
                v-if="userData.role === 'SUPERADMIN' || userData.role === 'ADMIN'"
                cols="12"
                md="12"
              >
                <VSelect
                  v-model="formData.role"
                  label="Роль"
                  :items="roles"
                  item-title="label"
                  item-value="value"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.name"
                  label="Имя"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.position"
                  label="Должность"
                  :rules="[requiredValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.email"
                  label="Эл. почта"
                  hint="На почту будет выслан пароль для входа"
                  persistent-hint
                  :rules="[requiredValidator, emailValidator]"
                />
              </VCol>
              <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.phone"
                  label="Номер телефона"
                  prefix="+7"
                  type="number"
                  maxlength="3"
                  :rules="[requiredValidator, phoneValidator]"
                />
              </VCol>
              <!-- <VCol
                cols="12"
                md="12"
              >
                <VTextField
                  v-model="formData.password"
                  label="Изменить пароль"
                  hint="Если менять не требуется, оставьте поле пустым"
                  persistent-hint
                />
              </VCol> -->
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
              <VCol cols="12">
                <VDivider class="mt-2 mb-2" />
              </VCol>
              <VCol
                v-if="!isPreloaderMods"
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
                      Права доступа
                    </div>
                    <span class="mt-1  text-sm text-primary">
                      Настройте права доступа для сотрудника<br>
                      Вы можете выдавать права доступа, которые выдали Вам
                    </span>
                  </div>
                </div>
                <div
                  v-for="(mod, index) in modList"
                  :key="index"
                  class="mt-6"
                >
                  <div class="font-weight-semibold mb-3">
                    {{ mod.name }}
                  </div>
                  <div class="border rounded">
                    <div
                      v-for="(option, optionIndex) in mod.options"
                      :key="optionIndex"
                      class="pr-4 pl-4 pt-2 pb-2"
                      :class="optionIndex !== mod.options.length - 1 ? 'border-b' : ''"
                    >
                      <div class="d-flex align-center justify-space-between">
                        <span>{{ option.name }}</span>
                        <VSwitch v-model="option.status" />
                      </div>
                    </div>
                  </div>
                </div>
              </VCol>
              <VCol
                v-else
                cols="12"
              >
                <PreloaderCircular />
              </VCol>
              <VCol
                v-if="!isPreloaderMods"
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
  action: EmployeeForm
  subject: Employee
  navActiveLink: users
</route>
