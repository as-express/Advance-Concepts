<script setup lang="ts">
const statistics = [
  {
    title: 'Оплачены',
    stats: '320',
    icon: 'tabler-cash',
    color: 'success',
  },
  {
    title: 'Тестовый период',
    stats: '120',
    icon: 'tabler-test',
    color: 'info',
  },
  {
    title: 'Просроченные',
    stats: '9',
    icon: 'tabler-clock',
    color: 'warning',
  },
  {
    title: 'Просроч. на тесте',
    stats: '12',
    icon: 'tabler-help',
    color: 'secondary',
  },
  {
    title: 'Удалены',
    stats: '1',
    icon: 'tabler-trash',
    color: 'error',
  },
]
</script>

<template>
  <VCard :title="$t('Статистика партнеров')">
    <template #append>
      <span class="text-body-2">Обновлено 1 час назад</span>
    </template>

    <VCardText class="pt-0">
      <VRow>
        <VCol
          v-for="item in statistics"
          :key="item.title"
          cols="6"
          md="2"
        >
          <div class="d-flex align-center">
            <VAvatar
              :color="item.color"
              variant="tonal"
              size="42"
              class="me-3"
            >
              <VIcon
                size="24"
                :icon="item.icon"
              />
            </VAvatar>

            <div class="d-flex flex-column">
              <span class="text-h6 font-weight-medium">{{ item.stats }}</span>
              <span class="text-caption">
                {{ item.title }}
              </span>
            </div>
          </div>
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
</template>
