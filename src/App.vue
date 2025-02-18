<script setup lang="ts">
import { useThemeConfig } from '@core/composable/useThemeConfig'
import { useHead } from '@vueuse/head'

const { syncInitialLoaderTheme, syncVuetifyThemeWithTheme: syncConfigThemeWithVuetifyTheme, isAppRtl } = useThemeConfig()

let locale = 'ru'

if (localStorage.getItem('lang')) { locale = localStorage.getItem('lang') as string}
let i18n = useI18n({ useScope: 'global' })
  
i18n.locale.value = locale;

syncInitialLoaderTheme()
syncConfigThemeWithVuetifyTheme()
useHead({
  title: 'DEMETRA - Бот для Каспи магазина',
  meta: [
    {
      name: 'description',
      content: 'Лучший бот для Каспи магазина, автоматическое опускание и поднятие цены. Автоматизация торговли на Каспи',
    },
    {
      name: 'keywords',
      content: 'каспи, каспий, магазин, бот, автоматизация, цены, demetra, деметра, bot',
    },
  ],
})
</script>

<template>
  <VLocaleProvider :rtl="isAppRtl">
    <VApp>
      <VMain>
        <RouterView />
      </VMain>
    </VApp>
  </VLocaleProvider>
</template>
