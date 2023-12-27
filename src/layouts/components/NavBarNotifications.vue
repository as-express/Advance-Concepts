<script lang="ts" setup>
import Notifications from '@core/components/Notifications.vue'
import type { Notification } from '@layouts/types'

// Images
import avatar3 from '@/assets/images/avatars/avatar-3.png'
import avatar4 from '@/assets/images/avatars/avatar-4.png'
import avatar5 from '@/assets/images/avatars/avatar-5.png'
import paypal from '@/assets/images/svg/paypal.svg'

const notifications: Notification[] = [
  {
    img: avatar4,
    title: 'Майское обновление! 🎉',
    subtitle: 'Ознакомтесь со списком обновлений',
    time: 'Сегодня',
  },
  {
    text: 'Ш',
    title: 'Авторизация неверна',
    subtitle: 'Магазин Шым все для всех',
    time: 'Cегодня',
  },
]
</script>

<template>
  <Notifications :notifications="notifications" />
</template>
