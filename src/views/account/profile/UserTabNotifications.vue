<script lang="ts" setup>
const notifications = ref([
  {
    type: 'Новости / Обновления',
    email: true,
    app: false,
    telegram: false,
  },
  {
    type: 'Акции на категории товаров',
    email: false,
    app: true,
    telegram: false,
  },
  {
    type: 'Вход с нового устройства',
    email: true,
    app: true,
    telegram: false,
  },
  {
    type: 'Акции DEMETRA',
    email: false,
    app: false,
    telegram: true,
  },
])
</script>

<template>
  <VCard class="user-tab-notification">
    <VCardItem>
      <VCardTitle>Настройка уведомлений</VCardTitle>
      <p class="text-sm mt-2 mb-0">
        Вы получите уведомление о выбранных ниже событиях.
      </p>
    </VCardItem>
    <VCardText>
      <VTable class="border rounded text-no-wrap">
        <thead>
          <tr>
            <th scope="col">
              Событие
            </th>
            <th scope="col">
              Эл. почта
            </th>
            <th scope="col">
              На сайте
            </th>
            <th scope="col">
              Telegram
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="notification in notifications"
            :key="notification.type"
          >
            <td>{{ notification.type }}</td>
            <td>
              <VCheckbox v-model="notification.email" />
            </td>
            <td>
              <VCheckbox
                v-model="notification.app"
              />
            </td>
            <td>
              <VCheckbox
                v-model="notification.telegram"
              />
            </td>
          </tr>
        </tbody>
      </VTable>
    </VCardText>

    <VCardText class="d-flex flex-wrap gap-4">
      <VBtn>Сохранить</VBtn>
    </VCardText>
  </VCard>
</template>
