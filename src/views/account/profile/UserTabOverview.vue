<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import noReferalImage from '@/assets/images/illustrations/laptop-girl.png'
import { emailValidator, requiredValidator } from '@validators'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import TableAvatar from '@/views/components/table/TableAvatar.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const props = defineProps<Props>()

const {
  sendPost,
  sendGet,
} = senderRequest()

interface Props {
  userId: number
  role: string
  referalPercent: number
}

const transitions = [
  {
    avatarIcon: 'tabler-browser-check',
    avatarColor: 'success',
    title: 'Процент от реферала',
    subtitle: 'Пополнение баланса',
    stats: '+3 000 ₸',
    profit: true,
  },
]

const refVForm = ref<VForm>()
const email = ref(null)
const sendInviteEmailStatus = ref(false)
const copyInviteLinkStatus = ref(false)

const sendReferalEmail = async () => {
  const res = <RequestResult> await sendPost('user-referal/send-invite-email', { email: email.value })
  if (res.requestStatus) {
    refVForm.value?.reset()
    refVForm.value?.resetValidation()

    sendInviteEmailStatus.value = true

    setTimeout(() => {
      sendInviteEmailStatus.value = false
    }, 5000)
  }
}

const onSubmit = () => {
  refVForm.value?.validate()
    .then(({ valid: isValid }) => {
      if (isValid)
        return sendReferalEmail()
    })
}

const refLink = ref()

const copyLink = () => {
  refLink.value.select()
  document.execCommand('copy')
  copyInviteLinkStatus.value = true
  setTimeout(() => {
    copyInviteLinkStatus.value = false
  }, 5000)
}

const isPreloaderReferal = ref(false)
const referalList = ref([])
const referalTotal = ref(0)

const fetchReferals = async () => {
  isPreloaderReferal.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('user-referal/get-user-referals', {})

  if (requestStatus) {
    referalList.value = data.list
    referalTotal.value = referalList.value.length
  }
  isPreloaderReferal.value = false
}

fetchReferals()
</script>

<template>
  <VRow>
    <VCol cols="12">
      <VCard>
        <VCardText>
          <h3 class="mb-8 text-center">
            Приглашайте новых пользователей<br>Зарабатывайте {{ props.referalPercent }}% с каждой оплаты пожизненно!
          </h3>
          <VRow cols="12">
            <VCol md="4">
              <div class="text-center">
                <VAvatar
                  color="warning"
                  size="100"
                  variant="tonal"
                >
                  <VIcon
                    size="40"
                    icon="tabler-message"
                  />
                </VAvatar>
                <h4 class="mt-4">
                  Отправьте приглашение
                </h4>
                <div class="text-sm mt-1">
                  Отправьте реферальную ссылку
                </div>
              </div>
            </VCol>
            <VCol md="4">
              <div class="text-center">
                <VAvatar
                  color="info"
                  size="100"
                  variant="tonal"
                >
                  <VIcon
                    size="40"
                    icon="tabler-user-plus"
                  />
                </VAvatar>
                <h4 class="mt-4">
                  Регистрация
                </h4>
                <div class="text-sm mt-1">
                  Пользователь регистрируется
                </div>
              </div>
            </VCol>
            <VCol md="4">
              <div class="text-center">
                <VAvatar
                  color="success"
                  size="100"
                  variant="tonal"
                >
                  <VIcon
                    size="40"
                    icon="tabler-cash"
                  />
                </VAvatar>
                <h4 class="mt-4">
                  Оплачивает
                </h4>
                <div class="text-sm mt-1">
                  Вы получаете {{ props.referalPercent }}% 🎉
                </div>
              </div>
            </VCol>
          </VRow>
        </VCardText>
        <VDivider />
        <VCardText class="ml-8 mr-8">
          <div>
            <VForm
              ref="refVForm"
              @submit.prevent="onSubmit"
            >
              <h3 class="mb-4">
                Пригласить пользователя
              </h3>
              <p class="text-secondary">
                Введите эл.почту друга и пригласите его присоединиться к DEMETRA 😍
              </p>
              <div class="d-flex">
                <VTextField
                  v-model="email"
                  placeholder="email@gmail.com"
                  :rules="[requiredValidator, emailValidator]"
                />
                <VBtn
                  class="ml-2"
                  type="submit"
                >
                  Отправить
                </VBtn>
              </div>
            </VForm>
            <div
              v-if="sendInviteEmailStatus"
              class="mt-3 text-success"
            >
              Приглашение отправлено! Вы можете отправить ещё парочку 😋
            </div>
          </div>
          <div class="mt-8">
            <h4 class="mb-4">
              Поделитесь пригласительной ссылкой
            </h4>
            <p class="text-secondary">
              Скопируйте ссылку отправьте другу или поделитесь в социальных сетях 🥳
            </p>
            <div class="d-flex">
              <VTextField
                ref="refLink"
                :value="`https://demetra.systems/register/?productId=${props.userId}`"
                readonly
              >
                <template #append-inner>
                  <span
                    class="text-success cursor-pointer"
                    @click="copyLink"
                  >Скопировать</span>
                </template>
              </VTextField>
            </div>
            <div
              v-if="copyInviteLinkStatus"
              class="mt-3 text-success"
            >
              Ссылка скопирована! Поделитесь ей со своими друзьями 😌
            </div>
          </div>
        </VCardText>
      </VCard>
    </VCol>

    <VCol cols="12">
      <!-- 👉 Activity timeline -->
      <VCard :title="`Список приглашенных пользователей (${referalTotal})`">
        <VCardText>
          <div
            v-if="!isPreloaderReferal && referalList.length === 0"
            class="justify-center h-100 align-center"
          >
            <div
              class="text-center mt-4"
            >
              <img
                :src="noReferalImage"
                alt="Нет рефералов"
                height="100"
              >
              <h2 class="mt-2">
                Рефералы отсутствуют
              </h2>
              <h3>
                Но это легко исправить 😉
              </h3>
              <p class="mt-2">
                Скопируйте ссылку и отправьте её своим друзьям
              </p>
            </div>
          </div>
          <div
            v-else-if="isPreloaderReferal"
            class="pa-4"
          >
            <PreloaderCircular />
          </div>
          <div v-else>
            <VList
              border
            >
              <template
                v-for="(row, index) in referalList"
                :key="index"
              >
                <VListItem>
                  <template #prepend>
                    <TableAvatar :img="row.user.avatar" />
                  </template>
                  <VListItemTitle>
                    {{ row.company }}
                  </VListItemTitle>
                  <VListItemSubtitle class="mt-1">
                    <span>{{ row.user.name }}</span>
                  </VListItemSubtitle>

                  <template #append>
                    <DateFormat
                      class="text-sm text-secondary"
                      :date="row.created"
                    />
                  </template>
                </VListItem>
                <VDivider v-if="index !== referalList.length - 1" />
              </template>
            </VList>
            <div class="text-center mt-6">
              Круто! Не останавливайтесь на достигнутом 🤩
            </div>
          </div>
        </VCardText>
      </VCard>
    </VCol>

    <VCol
      v-if="1 === 2"
      cols="12"
    >
      <VCard title="Список оплат">
        <VCardText>
          <VList class="card-list">
            <VListItem
              v-for="transition in transitions"
              :key="transition.title"
            >
              <template #prepend>
                <VAvatar
                  size="34"
                  :color="transition.avatarColor"
                  variant="tonal"
                  rounded
                >
                  <VIcon :icon="transition.avatarIcon" />
                </VAvatar>
              </template>

              <VListItemTitle class="font-weight-semibold">
                {{ transition.title }}
              </VListItemTitle>
              <VListItemSubtitle class="text-secondary mt-1">
                {{ transition.subtitle }} - Тест Компания
              </VListItemSubtitle>

              <template #append>
                <div class="d-flex align-center">
                  <span :class="`${transition.profit ? 'text-success' : 'text-error'} me-2`">{{ transition.stats }}</span>
                </div>
              </template>
            </VListItem>
          </VList>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>
</template>
