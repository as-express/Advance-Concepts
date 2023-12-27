<script setup lang="ts">
import { logout } from '@/plugins/auth/service'
import { getUserData } from '@/router/utils'
import { CDN_URL } from '@/plugins/consts'

const router = useRouter()
const userData = getUserData()

const initLogout = () => {
  logout()

  return router.push('/login')
}
</script>

<template>
  <VBadge
    dot
    location="bottom right"
    offset-x="3"
    offset-y="3"
    bordered
    color="success"
  >
    <VAvatar
      class="cursor-pointer"
      color="primary"
      variant="tonal"
    >
      <VImg
        v-if="userData && userData.avatar"
        class="popup-avatar"
        cover
        :src="`${CDN_URL}${userData.avatar}`"
      />
      <VIcon
        v-else
        icon="tabler-user"
      />

      <!-- SECTION Menu -->
      <VMenu
        activator="parent"
        width="230"
        location="bottom end"
        offset="14px"
      >
        <VList>
          <!-- 👉 User Avatar & Name -->
          <VListItem>
            <template #prepend>
              <VListItemAction start>
                <VBadge
                  dot
                  location="bottom right"
                  offset-x="3"
                  offset-y="3"
                  color="success"
                >
                  <VAvatar
                    color="primary"
                    variant="tonal"
                  >
                    <VImg
                      v-if="userData && userData.avatar"
                      class="popup-avatar2"
                      cover
                      :src="`${CDN_URL}${userData.avatar}`"
                    />
                    <VIcon
                      v-else
                      icon="tabler-user"
                    />
                  </VAvatar>
                </VBadge>
              </VListItemAction>
            </template>

            <VListItemTitle class="font-weight-semibold">
              {{ userData.name }}
            </VListItemTitle>
            <VListItemSubtitle>{{ userData.position }}</VListItemSubtitle>
          </VListItem>

          <VDivider class="my-2" />

          <!-- 👉 Profile -->
          <VListItem :to="{ name: 'profile-id', params: { id: 'my', tab: 'account' } }">
            <template #prepend>
              <VIcon
                class="me-2"
                icon="tabler-user"
                size="22"
              />
            </template>

            <VListItemTitle>Мой профиль</VListItemTitle>
          </VListItem>

          <VListItem
            v-if="userData?.partnerId"
            :to="{ name: 'plan' }"
          >
            <template #prepend>
              <VIcon
                class="me-2"
                icon="tabler-cash"
                size="22"
              />
            </template>

            <VListItemTitle>Оплата</VListItemTitle>
          </VListItem>

          <!-- 👉 FAQ -->
          <VListItem
            v-if="1 === 2"
            :to="{ name: 'faq' }"
          >
            <template #prepend>
              <VIcon
                class="me-2"
                icon="tabler-help"
                size="22"
              />
            </template>

            <VListItemTitle>Помощь</VListItemTitle>
          </VListItem>

          <!-- Divider -->
          <VDivider class="my-2" />

          <!-- 👉 Logout -->
          <VListItem
            link
            @click="initLogout"
          >
            <template #prepend>
              <VIcon
                class="me-2"
                icon="tabler-logout"
                size="22"
              />
            </template>

            <VListItemTitle>Выйти</VListItemTitle>
          </VListItem>
        </VList>
      </VMenu>
      <!-- !SECTION -->
    </VAvatar>
  </VBadge>
</template>
