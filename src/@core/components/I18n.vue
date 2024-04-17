<script setup lang="ts">
import type { Anchor } from 'vuetify/lib/components'
import type { I18nLanguage } from '@layouts/types'

interface Props {
  languages: I18nLanguage[]
  location?: Anchor
}

const props = withDefaults(defineProps<Props>(), {
  location: 'bottom end',
})

const emit = defineEmits<{
  (e: 'change', id: string): void
}>()


let { locale } = useI18n({ useScope: 'global' })

const handleLocaleChange = (localeCode:string) => {
  emit('change', localeCode)
  locale.value = localeCode; 
  localStorage.setItem('lang',localeCode)
}

</script>

<template>
  <VBtn
    icon
    variant="text"
    color="default"
    size="small"
  >
    {{locale}}
    <!-- Menu -->
    <VMenu
      activator="parent"
      :location="props.location"
      offset="14px"
    >
      <!-- List -->
      <VList min-width="175px">
        <!-- List item -->
        <VListItem
          v-for="lang in props.languages"
          :key="lang.locale"
          :value="lang.locale"
          @click="() => {
              handleLocaleChange(lang.locale)
          }"
        >
          <!-- Language label -->
          <VListItemTitle>{{ lang.label }}</VListItemTitle>
        </VListItem>
      </VList>
    </VMenu>
  </VBtn>
</template>
