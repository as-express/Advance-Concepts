<script lang="ts" setup>
import { VForm } from 'vuetify/components'
import noReferalImage from '@/assets/images/illustrations/laptop-girl.png'
import { emailValidator, requiredValidator } from '@validators'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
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
  const res = <RequestResult>await sendPost('user-referal/send-invite-email', { email: email.value })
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

  const { requestStatus, data } = <RequestResult>await sendGet('general/user/profile/get-user-referals', {})
  console.log(requestStatus, data);
  if (requestStatus) {
    referalList.value = data
    referalTotal.value = referalList.value.length
    console.log(referalList.value)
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
            {{ $t('pages.profile.invite-new-users') }}<br>
            {{ $t('pages.profile.earn-percent', { percent: props.referalPercent })}}
          </h3>
          <VRow cols="12">
            <VCol md="4">
              <div class="text-center">
                <VAvatar color="warning" size="100" variant="tonal">
                  <VIcon size="40" icon="tabler-message" />
                </VAvatar>
                <h4 class="mt-4">
                  {{ $t('pages.profile.send-refferal') }}
                </h4>
                <div class="text-sm mt-1">
                  {{ $t('pages.profile.send-refferal-link') }}
                </div>
              </div>
            </VCol>
            <VCol md="4">
              <div class="text-center">
                <VAvatar color="info" size="100" variant="tonal">
                  <VIcon size="40" icon="tabler-user-plus" />
                </VAvatar>
                <h4 class="mt-4">
                  {{ $t('pages.common.register') }}
                </h4>
                <div class="text-sm mt-1">
                  {{ $t('pages.profile.user-registering') }}
                </div>
              </div>
            </VCol>
            <VCol md="4">
              <div class="text-center">
                <VAvatar color="success" size="100" variant="tonal">
                  <VIcon size="40" icon="tabler-cash" />
                </VAvatar>
                <h4 class="mt-4">
                  {{ $t('pages.profile.paying') }}
                </h4>
                <div class="text-sm mt-1">
                  {{ $t('pages.profile.you-get-refferal-percent') }}
                  {{ props.referalPercent }}% 🎉
                </div>
              </div>
            </VCol>
          </VRow>
        </VCardText>
        <VDivider />
        <VCardText class="ml-8 mr-8">
          <div>
            <VForm ref="refVForm" @submit.prevent="onSubmit">
              <h3 class="mb-4">
                {{ $t('pages.profile.invite-user') }}
              </h3>
              <p class="text-secondary">
                {{ $t('pages.profile.enter-email-and-invite') }}
              </p>
              <div class="d-flex">
                <VTextField v-model="email" placeholder="email@gmail.com"
                  :rules="[requiredValidator, emailValidator]" />
                <VBtn class="ml-2" type="submit">
                  {{ $t('pages.common.send') }}
                </VBtn>
              </div>
            </VForm>
            <div v-if="sendInviteEmailStatus" class="mt-3 text-success">
              {{ $t('pages.profile.invite-sended') }}
            </div>
          </div>
          <div class="mt-8">
            <h4 class="mb-4">
              {{ $t('pages.profile.invite-with-link') }}
            </h4>
            <p class="text-secondary">
              {{ $t('pages.profile.copy-invite-link-social') }}
            </p>
            <div class="d-flex">
              <VTextField ref="refLink" :value="`https://demetra.systems/register/?productId=${props.userId}`" readonly>
                <template #append-inner>
                  <span class="text-success cursor-pointer" @click="copyLink">
                    {{ $t('pages.common.copy') }}
                  </span>
                </template>
              </VTextField>
            </div>
            <div v-if="copyInviteLinkStatus" class="mt-3 text-success">
              {{ $t('pages.profile.invite-link-copied') }}
            </div>
          </div>
        </VCardText>
      </VCard>
    </VCol>

    <VCol cols="12">
      <!-- 👉 Activity timeline -->
      <VCard :title="`Список приглашенных пользователей (${referalTotal})`">
        <VCardText>
          <div v-if="!isPreloaderReferal && referalList.length === 0" class="justify-center h-100 align-center">
            <div class="text-center mt-4">
              <div class="flex justify-center">
                <img class="h-40" :src="noReferalImage" alt="Нет рефералов" >
              </div>
              <h2 class="mt-2">
              {{ $t('pages.profile.no-referals') }}
              </h2>
              <h3>
                {{ $t('pages.profile.but-it-can-be-easily-solve') }}
              </h3>
              <p class="mt-2">
                {{ $t('pages.profile.copy-invite-link') }}
              </p>
            </div>
          </div>
          <div v-else-if="isPreloaderReferal" class="pa-4">
            <PreloaderCircular />
          </div>
          <div v-else>
            <VList border>
              <template v-for="(row, index) in referalList" :key="index">
                <VListItem>
                  <template #prepend>
                    <TableAvatar :img="row.rootUser.avatar" />
                  </template>
                  <VListItemTitle>
                    {{ row.companyName }}
                  </VListItemTitle>
                  <VListItemSubtitle class="mt-1">
                    <span>{{ row.rootUser.name }}</span>
                  </VListItemSubtitle>

                  <template #append>
                    <DateFormat class="text-sm text-secondary" :date="row.created" />
                  </template>
                </VListItem>
                <VDivider v-if="index !== referalList.length - 1" />
              </template>
            </VList>
            <div class="text-center mt-6">
              {{ $t('pages.profile.great-dont-stop') }}
            </div>
          </div>
        </VCardText>
      </VCard>
    </VCol>

    
  </VRow>
</template>
