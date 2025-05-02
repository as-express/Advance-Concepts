<template>
  <VRow class="mb-2">
    <VCol cols="12">
      <div class="d-flex">
        <VTextField
          v-model="searchQuery"
          prepend-inner-icon="tabler-search"
          placeholder="Поиск в Магазине"
          clearable
          variant="outlined"
          density="comfortable"
          hide-details
          @input="handleSearch"
          @click:clear="handleClearSearch"
        />
      </div>
    </VCol>
  </VRow>
</template>

<script setup lang="ts">
import debounce from 'lodash.debounce'

const searchQuery = ref('')

const emit = defineEmits<{
  (e: 'onInputSearch', value: string): void
  (e: 'onClearSearch'): void
}>()

const handleSearch = debounce((event: Event) => {
  emit('onInputSearch', (event.target as HTMLInputElement).value)
}, 500)

const handleClearSearch = () => {
  emit('onClearSearch')
}
</script>
