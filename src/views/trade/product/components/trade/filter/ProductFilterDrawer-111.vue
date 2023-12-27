<script setup lang="ts">
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

interface Props {
  isDrawerOpen: boolean
  filters: object[]
  selectedFilters: any
  isPreloader: boolean
  activeFilter: boolean
  currentRange?: number[]
  omarket?: boolean
}

interface Emit {
  (e: 'update:isDrawerOpen', value: boolean): void
  (e: 'updateFilters', value: any): void
  (e: 'clearFilter'): void
  (e: 'updateStatus', status: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const closeNavigationDrawer = () => {
  emit('update:isDrawerOpen', false)
}

const handleDrawerModelValueUpdate = (val: boolean) => {
  emit('update:isDrawerOpen', val)
}

const selectedFilters = ref(props.selectedFilters)

const isActiveFilter = ref(false)

const checkIsActiveFilter = () => {
  const keys = Object.keys(selectedFilters.value)

  const activeFilters = keys.filter(key => selectedFilters.value[key] !== null)

  isActiveFilter.value = !!activeFilters.length

  emit('updateStatus', !!activeFilters.length)

  return !!activeFilters.length
}

checkIsActiveFilter()

watch(props, () => {
  selectedFilters.value = props.selectedFilters
  checkIsActiveFilter()
})

watch(selectedFilters.value, () => {
  emit('updateFilters', selectedFilters.value)
})

const clearFilter = () => {
  emit('clearFilter')
}

const ps = ref()
const isShowFilter = ref()

const showFilter = (index: number) => {
  if (isShowFilter.value === index)
    isShowFilter.value = null
  else isShowFilter.value = index

  setTimeout(() => {
    ps.value.update()
  }, 10)
}

const range = ref(props.currentRange)

const filters = ref([
  {
    label: 'Статус',
    key: 'isOnSale',
    items: [
      {
        label: 'На продаже',
        value: true,
      },
      {
        label: 'Снят с продажи',
        value: false,
      },
    ],
  },
  {
    label: 'Бот',
    key: 'isBotEnabled',
    items: [
      {
        label: 'Активен',
        value: true,
      },
      {
        label: 'Отключен',
        value: false,
      },
    ],
  },
  {
    label: 'Мин.цена',
    key: 'minPrice',
    items: [
      {
        label: 'Не указана',
        value: 'NONE',
      },
      {
        label: 'Достигнута',
        value: 'YES',
      },
      {
        label: 'Не достигнута',
        value: 'NO',
      },
    ],
  },
  {
    label: 'Предзаказ',
    key: 'isPreOrder',
    items: [
      {
        label: 'Есть',
        value: true,
      },
      {
        label: 'Нет',
        value: false,
      },
    ],
  },

  {
    label: 'Понижение',
    key: 'isDownPrice',
    items: [
      {
        label: 'Вкл',
        value: true,
      },
      {
        label: 'Выкл',
        value: false,
      },
    ],
  },

  {
    label: 'Повышение',
    key: 'isUpPrice',
    items: [
      {
        label: 'Вкл',
        value: true,
      },
      {
        label: 'Выкл',
        value: false,
      },
    ],
  },
])
</script>

<template>
  <VNavigationDrawer
    temporary
    :width="400"
    location="end"
    class="scrollable-content"
    :model-value="props.isDrawerOpen"
    @update:model-value="handleDrawerModelValueUpdate"
  >
    <div class="d-flex align-center pa-6 pb-4">
      <h6 class="text-h6">
        Фильтр
      </h6>

      <VSpacer />
      <VBtn
        variant="tonal"
        color="default"
        icon
        size="32"
        class="rounded"
        @click="closeNavigationDrawer"
      >
        <VIcon
          size="18"
          icon="tabler-x"
        />
      </VBTn>
    </div>
    <PerfectScrollbar
      ref="ps"
      :options="{ wheelPropagation: false }"
      class="h-100"
    >
      <div
        v-if="props.isPreloader"
        class="d-flex position-absolute w-100 h-100 justify-center"
        style="z-index:1;"
      >
        <div
          class="position-absolute w-100 h-100 bg-var-theme-background"
          style="opacity:0.7"
        />
        <PreloaderCircular />
      </div>
      <VCard
        class="mt-n4"
        flat
      >
        <VCardText>
          <div v-for="(group, index) in filters">
            <VDivider
              v-if="index !== 0"
              class="mt-3 mb-3"
            />
            <div class="mb-2 text-subtitle-2">
              {{ group.label }}
            </div>
            <VCheckbox
              v-for="(item, indexItem) in group.items"
              :key="indexItem"
              v-model="selectedFilters[group.key]"
              density="compact"
              :true-value="item.value"
              :false-value="null"
              :label="item.label"
            >
              <template #label>
                <div class="text-sm">
                  <span class="text-secondary">{{ item.label }}</span>
                </div>
              </template>
            </VCheckbox>
          </div>
        </VCardText>
      </VCard>
    </PerfectScrollbar>
    <div
      class="d-flex justify-end gap-6 align-center pt-3 pb-3 pl-6 pr-6 text-right border-t"
    >
      <span
        v-if="isActiveFilter"

        class="text-link"
        @click="emit('clearFilter')"
      >Сбросить фильтр</span>
      <VBtn>Применить</VBtn>
    </div>
  </VNavigationDrawer>
</template>
