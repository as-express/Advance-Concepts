<script lang="ts" setup>
import teacherImage from '@/assets/images/illustrations/laptop-girl.png'

interface Props {
  title: string
  text: string
}
const props = defineProps<Props>()
</script>

<template>
  <div style="max-width:400px">
    <div class="text-center">
      <div class="flex justify-center">
        <img class="h-40" :src="teacherImage" >
      </div>
      <div class="font-weight-semibold mt-1">
        Я помогу Вам...
      </div>
    </div>
    <div class="mt-2 text-center">
      <p>Для начала выберите из списка интеграцию, которую хотите добавить. Скорее всего, Вас интересует KASPI - магазин
        и наш мощнейший бот.<br>Выберите и нажмите далее 😇</p>
    </div>
  </div>
</template>
