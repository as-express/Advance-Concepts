<script lang="ts" setup>
import I18n from '@core/components/I18n.vue'
import type { I18nLanguage } from '@layouts/types'


const i18nCompLanguages: I18nLanguage[] = [
  {
    label: 'Русский',
    locale: 'ru',
  },
  {
    label: 'Қазақ',
    locale: 'kz',
  },
]

const handleLangChange = (lang: string) => {}
</script>

<template>
  <I18n
    :languages="i18nCompLanguages"
    @change="handleLangChange"
  />
</template>
