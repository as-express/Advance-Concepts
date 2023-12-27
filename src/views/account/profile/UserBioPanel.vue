<script setup lang="ts">
import formatUtils from '@/plugins/format.utils'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import UserAvatar from '@/views/account/profile/UserAvatar.vue'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const props = defineProps<Props>()

const {
  sendGet,
} = senderRequest()

const { formatNumber } = formatUtils()

interface Props {
  userData: {
    id: number
    name: string
    email: string
    phone: string
    position: string
    partner: {
      company: string
    }
    avatar: string
  }
}

const isUserInfoEditDialogVisible = ref(false)

const userBalance = ref(null)

const preloaderBalance = ref(false)

const fetchBalance = async () => {
  preloaderBalance.value = true

  const res = <RequestResult> await sendGet('user-profile/get-balance', {})
  if (res.requestStatus) {
    const { balance } = res.data

    userBalance.value = balance
  }
  preloaderBalance.value = false
}

fetchBalance()

const currentRoutrer = useRouter()

const goWithdrawal = () => {
  return currentRoutrer.push('/withdrawal/')
}
</script>

<template>
  <VRow>
    <!-- SECTION User Details -->
    <VCol cols="12">
      <VCard v-if="props.userData">
        <VCardText class="text-center pt-12">
          <UserAvatar :avatar="props.userData.avatar" />

          <h6 class="text-h6 mt-4">
            {{ props.userData.name }}
          </h6>

          <VChip
            label
            size="small"
            class="text-capitalize mt-4"
          >
            {{ props.userData.position }}
          </VChip>
        </VCardText>
        <VDivider />

        <!-- 👉 Details -->
        <VCardText>
          <VTimeline
            align="start"
            justify="center"
            truncate-line="both"
            density="compact"
          >
            <VTimelineItem
              size="x-small"
              fill-dot
            >
              <template #icon>
                <div class="v-timeline-avatar-wrapper rounded-circle">
                  <VAvatar size="x-small">
                    <VIcon
                      size="16"
                      icon="tabler-home"
                      color="secondary"
                    />
                  </VAvatar>
                </div>
              </template>

              <div class="d-flex justify-space-between text-subtitle-2">
                <span class="font-weight-regular">
                  Компания
                </span>
                <span class="font-weight-semibold">{{ props.userData?.partner?.company ? props.userData.partner.company : 'DEMETRA' }}</span>
              </div>
            </VTimelineItem>
            <VTimelineItem
              size="x-small"
              fill-dot
            >
              <template #icon>
                <div class="v-timeline-avatar-wrapper rounded-circle">
                  <VAvatar size="x-small">
                    <VIcon
                      size="16"
                      icon="tabler-mail"
                      color="secondary"
                    />
                  </VAvatar>
                </div>
              </template>

              <div class="d-flex justify-space-between text-subtitle-2">
                <span class="font-weight-regular">
                  Эл.почта
                </span>
                <span class="font-weight-semibold">{{ props.userData.email }}</span>
              </div>
            </VTimelineItem>
            <VTimelineItem
              size="x-small"
              fill-dot
            >
              <template #icon>
                <div class="v-timeline-avatar-wrapper rounded-circle">
                  <VAvatar size="x-small">
                    <VIcon
                      size="16"
                      icon="tabler-cash"
                      color="secondary"
                    />
                  </VAvatar>
                </div>
              </template>

              <div class="d-flex justify-space-between text-subtitle-2">
                <div>
                  <span class="font-weight-regular">
                    Номер телефона
                  </span>
                </div>
                <div>
                  <span class="font-weight-semibold">+7 {{ props.userData.phone }}</span>
                </div>
              </div>
            </VTimelineItem>
            <VTimelineItem
              size="x-small"
              fill-dot
            >
              <template #icon>
                <div class="v-timeline-avatar-wrapper rounded-circle">
                  <VAvatar size="x-small">
                    <VIcon
                      size="16"
                      icon="tabler-calendar"
                      color="secondary"
                    />
                  </VAvatar>
                </div>
              </template>

              <div class="d-flex justify-space-between text-subtitle-2">
                <span class="font-weight-regular">
                  Дата регистрации
                </span>
                <span class="font-weight-semibold">
                  <DateFormat :date="props.userData.created" />
                </span>
              </div>
            </VTimelineItem>
            <VTimelineItem
              size="x-small"
              fill-dot
            >
              <template #icon>
                <div class="v-timeline-avatar-wrapper rounded-circle">
                  <VAvatar size="x-small">
                    <VIcon
                      size="16"
                      icon="tabler-cash"
                      color="success"
                    />
                  </VAvatar>
                </div>
              </template>

              <div class="d-flex justify-space-between text-subtitle-2">
                <div>
                  <span class="font-weight-regular">
                    Доход с рефералов
                  </span>
                  (<span
                    class="text-primary cursor-pointer"
                    @click="goWithdrawal"
                  >Вывести</span>)
                </div>
                <div
                  v-if="!preloaderBalance"
                  class="d-flex"
                >
                  <VHover>
                    <template #default="{ isHovering, props }">
                      <VIcon
                        v-bind="props"
                        :color="isHovering ? '' : 'primary'"
                        icon="tabler-refresh"
                        class="cursor-pointer mr-1"
                        @click="fetchBalance"
                      />
                    </template>
                  </VHover>

                  <span class="font-weight-semibold">{{ formatNumber(userBalance) }} ₸</span>
                </div>
                <div v-else>
                  Загрузка
                </div>
              </div>
            </VTimelineItem>
          </VTimeline>
        </VCardText>
      </VCard>
    </VCol>
  </VRow>

  <!-- 👉 Edit user info dialog -->
  <UserInfoEditDialog
    v-model:isDialogVisible="isUserInfoEditDialogVisible"
    :user-data="props.userData"
  />
</template>

<style lang="scss" scoped>
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}
</style>
