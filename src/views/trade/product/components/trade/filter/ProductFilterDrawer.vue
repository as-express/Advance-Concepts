<script setup lang="ts">
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

interface Props {
  isDrawerOpen: boolean
  filters: object[]
  selectedFilters: object
  isPreloader: boolean
  activeFilter: boolean
  currentRange?: number[]
  omarket?: boolean
}

interface Emit {
  (e: 'update:isDrawerOpen', value: boolean): void
  (e: 'updateFilters', value: any): void
  (e: 'clearFilter'): void
  (e: 'updateRange', range: any): void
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

watch(props, () => {
  selectedFilters.value = props.selectedFilters
})

watch(selectedFilters.value, () => {
  emit('updateFilters', selectedFilters.value)
})

const clearFilter = () => {
  emit('clearFilter')
}


const getFilterLabel = (key: string, value: any) => {
  // if (key === 'offerStatus') {
  //   if (value === 'ACTIVE')
  //     return 'На продаже'
  //
  //   return 'Снят с продажи'
  // }
  //
  // if (key === 'rrc' || key === 'upPrice' || key === 'downPrice') {
  //   if (value === 'on')
  //     return 'Вкл'
  //
  //   return 'Выкл'
  // }
  // if (key === 'preOrder' && value === '0')
  //   return 'Без предзаказа'
  //
  // if (key === 'pos' && value === '0')
  //   return 'Неизвестно'
  //
  // if (key === 'minPrice') {
  //   if (value === 'aNone')
  //     return 'Не указана'
  //   if (value === 'bYes')
  //     return 'Достигнута'
  //
  //   return 'Не достигнута'
  // }
  //
  // if (key === 'marginType') {
  //   if (value === 'bMinus')
  //     return 'Минусовая'
  //   if (value === 'aPlus')
  //     return 'Плюсовая'
  //
  //   return 'Не указана опт.цена'
  // }
  //
  // if (props?.omarket && (key === 'pos' || key === 'posRegion')) {
  //   if (value === 'aFirst')
  //     return 1
  //
  //   if (value === 'bTwo')
  //     return 2
  //
  //   if (value === 'cOther')
  //     return 'Остальные'
  //
  //   return 'Не найден'
  // }
  //
  // if (key === 'status') {
  //   if (value === 'UNKNOWN')
  //     return 'Не мониторился'
  //
  //   if (value === 'INACTIVE')
  //     return 'Снят с продажи'
  //
  //   return 'На продаже'
  // }
  //
  // return value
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

const updateRange = (isDefault: boolean) => {
  if (isDefault)
    range.value = [1, 35]
  emit('updateRange', range.value)
}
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
          <div
            v-for="(filter, index) in props.filters"
            :key="index"
          >
            <VDivider
              v-if="index !== 0"
              class="mt-3 mb-3"
            />
            <div class="mb-2 text-subtitle-2">
              {{ filter.label }}
            </div>
            <div v-if="filter.items.length">
              <VCheckbox
                v-for="(item, itemIndex) in filter.items"
                :key="itemIndex"
                v-model="selectedFilters[filter.key]"
                density="compact"
                :value="item.key"
                :class="itemIndex < 5 || isShowFilter === index ? `d-block` : 'd-none'"
              >
                <template #label>
                  <div class="text-sm">
                    <span class="text-secondary">{{ item.label }}</span> <span class="text-disabled">({{ item.doc_count }})</span>
                  </div>
                </template>
              </VCheckbox>
              <div
                v-if="filter.items.length > 5"
                class="text-link text-caption mt-1"
                @click="showFilter(index)"
              >
                {{ isShowFilter === index ? 'Скрыть' : 'Показать еще' }}
              </div>
            </div>
            <div
              v-else
              class="text-sm text-secondary"
            >
              Отсутствуют
            </div>

            <div v-if="filter.key === 'pos' && props.omarket">
              <div class="mt-3 mb-2 text-sm text-secondary">
                Учитывать города от <span class="font-weight-bold">{{ range[0] }} шт</span> до <span class="font-weight-bold">{{ range[1] }} шт</span>
              </div>
              <VRangeSlider
                v-model="range"
                thumb-label="never"
                :step="1"
                :min="1"
                :max="35"
              />
              <div class="d-flex gap-3">
                <VBtn
                  v-if="JSON.stringify(props.currentRange) !== JSON.stringify(range)"
                  variant="outlined"
                  size="small"
                  class="mt-1"
                  @click="updateRange(false)"
                >
                  Применить
                </VBtn>
                <VBtn
                  v-if="JSON.stringify(props.currentRange) !== JSON.stringify([1, 35])"
                  variant="outlined"
                  color="secondary"
                  size="small"
                  class="mt-1"
                  @click="updateRange(true)"
                >
                  Сбросить
                </VBtn>
              </div>
              <div
                class="mt-3 text-sm text-warning"
              >
                Например, увидеть товары в котором второе место в 3-х городах
              </div>
            </div>
          </div>
        </VCardText>
      </VCard>
    </PerfectScrollbar>
    <div
      v-if="props.activeFilter"
      class="pt-3 pb-3 pr-6 text-right border-t"
    >
      <span
        class="text-link"
        @click="clearFilter"
      >Сбросить фильтр</span>
    </div>
  </VNavigationDrawer>
</template>
