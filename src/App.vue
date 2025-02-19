<script setup lang="ts">
import { useThemeConfig } from '@core/composable/useThemeConfig'
import { useHead } from '@vueuse/head'

const { syncInitialLoaderTheme, syncVuetifyThemeWithTheme: syncConfigThemeWithVuetifyTheme, isAppRtl } = useThemeConfig()

let locale = 'ru'

if (localStorage.getItem('lang')) { locale = localStorage.getItem('lang') as string }
let i18n = useI18n({ useScope: 'global' })

i18n.locale.value = locale;

syncInitialLoaderTheme()
syncConfigThemeWithVuetifyTheme()
useHead({
  title: 'DEMETRA - Бот для Каспи магазина',
  meta: [
    {
      name: 'description',
      content: 'Лучший бот для Каспи магазина, автоматическое опускание и поднятие цены. Автоматизация торговли на KASPI',
    },
    {
      name: 'keywords',
      content: 'каспи, kaspi, поднятие, увеличение продаж, магазин, бот, bot, автоматизация, цены, demetra, деметра',
    },
  ],
})
const showLanding = ref(true);

onMounted(() => {
  // Если пользователь уже на сайте — убираем лендинг
  if (window.location.pathname !== "/") {
    showLanding.value = false;
  }
});
</script>

<template>
  <VLocaleProvider :rtl="isAppRtl">
    <VApp>
      <VMain>
        <Landing v-if="showLanding" />
        <RouterView />
      </VMain>
    </VApp>
  </VLocaleProvider>
</template>
