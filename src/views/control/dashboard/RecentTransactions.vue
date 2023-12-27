<script setup lang="ts">
const transitions = [
  {
    avatarIcon: 'tabler-browser-check',
    avatarColor: 'success',
    title: 'Пополнение баланса',
    subtitle: 'Компания KazInvest',
    stats: '+30 000 ₸',
    profit: true,
  },
  {
    avatarIcon: 'tabler-browser-check',
    avatarColor: 'success',
    title: 'Пополнение баланса',
    subtitle: 'Компания Marwin',
    stats: '+900 000 ₸',
    profit: true,
  },
  {
    avatarIcon: 'tabler-browser-check',
    avatarColor: 'success',
    title: 'Пополнение баланса',
    subtitle: 'Компания Шым все для всех',
    stats: '+50 000 ₸',
    profit: true,
  },
  {
    avatarIcon: 'tabler-wallet',
    avatarColor: 'error',
    title: 'Покупка оборудования',
    subtitle: 'Монитор',
    stats: '-169 000 ₸',
    profit: false,
  },
  {
    avatarIcon: 'tabler-browser-check',
    avatarColor: 'success',
    title: 'Пополнение баланса',
    subtitle: 'Компания Telenova',
    stats: '+130 000 ₸',
    profit: true,
  },
  {
    avatarIcon: 'tabler-wallet',
    avatarColor: 'error',
    title: 'Покупка оборудования',
    subtitle: 'Кресло',
    stats: '-21 000 ₸',
    profit: false,
  },
]
</script>

<template>
  <VCard
    :title="$t('Последние транзакции')"
    subtitle="В этом месяце было 98 транзакций"
  >
    <template #append>
      <div class="mt-n4 me-n2">
        <VBtn
          icon
          color="default"
          size="x-small"
          variant="plain"
        >
          <VIcon
            size="22"
            icon="tabler-dots-vertical"
          />

          <VMenu activator="parent">
            <VList>
              <VListItem
                v-for="(item, index) in ['Refresh', 'Download', 'View All']"
                :key="index"
                :value="index"
              >
                <VListItemTitle>{{ item }}</VListItemTitle>
              </VListItem>
            </VList>
          </VMenu>
        </VBtn>
      </div>
    </template>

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
          <VListItemSubtitle>
            {{ transition.subtitle }}
          </VListItemSubtitle>

          <template #append>
            <div class="d-flex align-center">
              <span :class="`${transition.profit ? 'text-success' : 'text-error'} me-2`">{{ transition.stats }}</span>
            </div>
          </template>
        </VListItem>
      </VList>
      <div class="mt-4">
        <RouterLink :to="{ name: 'home' }">
          Смотреть все
        </RouterLink>
      </div>
    </VCardText>
  </VCard>
</template>
