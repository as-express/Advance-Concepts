<script lang="ts" setup>
import { getLocalStorageArrayJSON, multipleLogin } from '@/plugins/auth/service'
import TableAvatar from '@/views/components/table/TableAvatar.vue'

const accounts = ref(getLocalStorageArrayJSON('multipleAccounts'))

const localCurrentProfile = localStorage.getItem('userData')
const currentProfile = localCurrentProfile ? JSON.parse(localCurrentProfile) : null

const clear = () => {
  accounts.value = []
}
</script>

<template>
  <VBtn
    v-if="accounts.length > 0"
    icon
    variant="text"
    color="default"
    size="small"
  >
    <VBadge
      color="primary"
      :content="accounts.length"
    >
      <VIcon
        icon="tabler-users"
        size="24"
      />
    </VBadge>

    <VMenu
      activator="parent"
      width="380px"
      location="bottom end"
      offset="14px"
    >
      <VList class="py-0">
        <!-- 👉 Header -->
        <VListItem
          title="Управление аккаунтами"
          class="notification-section"
          height="48px"
        >
          <template #append>
            <VChip
              v-if="accounts.length"
              color="primary"
              size="small"
            >
              {{ accounts.length }} шт
            </VChip>
          </template>
        </VListItem>

        <VDivider />
        <template
          v-for="(account, key) in accounts"
          :key="key"
        >
          <VListItem
            lines="one"
            min-height="66px"
          >
            <template #prepend>
              <VListItemAction start>
                <div class="d-flex align-center">
                  <TableAvatar :img="account.avatar" />
                  <div>
                    <div class="font-weight-bold" v-if="currentProfile.id === account.userId">
                      {{ account.company }}
                    </div>
                    <div
                      v-else
                      class="text-link"
                      @click="multipleLogin(account.userId)"
                    >
                      {{ account.company }}
                    </div>
                    <div class="text-sm">
                      <span
                        v-if="account.partnerId"
                        class="pr-1"
                      >ID: {{ account.partnerId }} /</span>{{ account.name }}
                    </div>
                  </div>
                </div>
              </VListItemAction>
            </template>
            <template
              v-if="currentProfile.id === account.userId"
              #append
            >
              <VChip color="success">
                Текущий
              </VChip>
            </template>
          </VListItem>
          <VDivider />
        </template>

        <!-- 👉 Footer -->
        <VListItem class="notification-section">
          <VBtn
            block
            @click="clear"
          >
            Очистить список
          </VBtn>
        </VListItem>
      </VList>
    </VMenu>
  </VBtn>
</template>

<style lang="scss">
.notification-section {
  padding: 14px !important;
}
</style>
