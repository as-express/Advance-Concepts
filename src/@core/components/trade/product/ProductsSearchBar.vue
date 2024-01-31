<script setup lang="ts">
import debounce from 'lodash.debounce'
import type { ITableParams } from '@/plugins/table/service'

interface Emit {
  (e: 'onInputSearch', value: string): void
  (e: 'onPerPageChange', value: number): void
  (e: 'onClearSearch'): void
  (e: 'onOpenProductFilter'): void
}

const props = defineProps<{ tableParams: ITableParams; activeFilter: string }>()
const emit = defineEmits<Emit>()

const searchQuery = ref(props.tableParams.search)

const handleSearch = debounce((event: Event) => {
  emit('onInputSearch', (event.target as HTMLInputElement).value)
}, 500)

const handlePerPageChange = (value: string) => emit('onPerPageChange', +value)

const handleOpenProductFilter = () => emit('onOpenProductFilter')

const handleClearSearch = () => emit('onClearSearch')
</script>

<template>
  <VRow class="pa-4">
    <VCol cols="12" md="12">
      <div class="d-flex">
        <VTextField
          v-model="searchQuery"
          prepend-inner-icon="tabler-search"
          placeholder="Поиск по названию, артикулу, категории, бренду"
          clearable
          @input="handleSearch"
          @click:clear="handleClearSearch"
        />
        <div class="ml-2 d-none d-lg-block" style="width: 80px">
          <VSelect
            variant="outlined"
            density="compact"
            :items="[10, 20, 30, 50, 100]"
            :value="tableParams.pagination.perPage"
            @update:model-value="handlePerPageChange"
          />
        </div>
        <VSpacer />
        <VBtn
          :color="!activeFilter ? 'secondary' : 'warning'"
          @click="handleOpenProductFilter"
        >
          Фильтр
        </VBtn>
      </div>
    </VCol>
  </VRow>
</template>
