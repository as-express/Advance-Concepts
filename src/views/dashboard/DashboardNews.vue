<script lang="ts" setup>
import avatar5 from '@/assets/images/avatars/avatar-5.png'
import Telegram from '@/views/dashboard/components/Telegram.vue'

const files = [
  {
    color: 'blue',
    icon: 'tabler-clipboard-text',
    subtitle: 'Jan 20, 2014',
    title: 'Vacation itinerary',
  },
  {
    color: 'amber',
    icon: 'tabler-device-mobile-rotated',
    subtitle: 'Jan 10, 2014',
    title: 'Kitchen remodel',
  },
]

const folders = [
  {
    subtitle: '18 марта 2023',
    title: 'DEMETRA стала официальным партнером KASPI',
  },
  {
    subtitle: '25 марта 2023',
    title: 'Кто монополист? Возможно DEMETRA',
  },
  {
    subtitle: '20 апреля 2023',
    title: 'DEMETRA поглотила KASPI BANK',
  },
]
</script>

<template>
  <VCard>
    <VCardItem>
      <VCardTitle>Новости / Обновления</VCardTitle>
    </VCardItem>

    <VCardText>
      <VList
        class="pt-0 pb-0"
        lines="two"
      >
        <VListItem
          v-for="(folder, index) in folders"
          :key="index"
          :title="folder.title"
          :subtitle="folder.subtitle"
          class="cursor-pointer pl-0 pr-0"
        >
          <template #prepend>
            <VAvatar
              color="secondary"
            >
              <VImg :src="avatar5" />
            </VAvatar>
          </template>
        </VListItem>
      </VList>
      <div class="mt-2">
        <RouterLink :to="{ name: 'home' }">
          Смотреть все
        </RouterLink>
      </div>
      <VDivider class="mt-4 mb-4" />
      <Telegram />
    </VCardText>
  </VCard>
</template>
