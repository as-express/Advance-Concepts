<script setup lang="ts">
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import formatUtils from '@/plugins/format.utils'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const { formatNumber } = formatUtils()

interface Props {
  isDrawerOpen: boolean
  filters: object[]
  range: {
    sellerMin: number
    sellerMax: number
    priceMin: number
    priceMax: number

    // ratingMin: number
    // ratingMax: number
    reviewMin: number
    reviewMax: number

    // weightMin: number
    // weightMax: number
    orderCountMin: number
    orderCountMax: number
    turnoverMin: number
    turnoverMax: number
  }
  selectedFilters: any
  isPreloader: boolean
  activeFilter: boolean
}

interface Emit {
  (e: 'update:isDrawerOpen', value: boolean): void
  (e: 'updateRange', value: any): void
  (e: 'clearFilter'): void
}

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

// watch(selectedFilters.value, () => {
//   emit('updateFilters', selectedFilters.value)
// })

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

const getRangeValue = (field: string) => {
  if (props.selectedFilters[field]?.length) {
    const selectedMin = parseFloat(props.selectedFilters[field][0])
    const selectedMax = parseFloat(props.selectedFilters[field][1])

    // const min = parseFloat(props.range[`${field}Min`])
    // const max = parseFloat(props.range[`${field}Max`])
    //
    // let currentMin = selectedMin
    // let currentMax = selectedMax
    // if (selectedMin < min)
    //   currentMin = min
    //
    // if (selectedMax > max)
    //   currentMax = max
    //
    // if (min === max) {
    //   currentMin = min
    //   currentMax = max
    // }

    return [selectedMin, selectedMax]
  }
  else { return [props.range[`${field}Min`], props.range[`${field}Max`]] }
}

const range = ref({
  seller: getRangeValue('seller'),
  price: getRangeValue('price'),
  review: getRangeValue('review'),
  orderCount: getRangeValue('orderCount'),
  turnover: getRangeValue('turnover'),

  // weight: getRangeValue('weight'),
})

const acceptFilters = () => {
  emit('updateRange', range.value)
}

const clearFilter = () => {
  range.value = {
    seller: [props.range.sellerMin, props.range.sellerMax],
    price: [props.range.priceMin, props.range.priceMax],
    review: [props.range.reviewMin, props.range.reviewMax],
    orderCount: [props.range.orderCountMin, props.range.orderCountMax],
    turnover: [props.range.turnoverMin, props.range.turnoverMax],

    // weight: [props.range.weightMin, props.range.weightMax],
  }
  emit('clearFilter')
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
            <div v-if="filter.items.length > 0">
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
                    <span class="text-secondary">{{ item.key }}</span> <span class="text-disabled">({{ item.doc_count }})</span>
                  </div>
                </template>
              </VCheckbox>
            </div>
            <div
              v-else
              class="text-sm text-secondary"
            >
              Не найдено
            </div>
            <div
              v-if="filter.items.length > 5"
              class="text-link text-caption mt-1"
              @click="showFilter(index)"
            >
              {{ isShowFilter === index ? 'Скрыть' : 'Показать еще' }}
            </div>
          </div>
          <div>
            <VDivider
              class="mt-3 mb-3"
            />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Продажи от <span class="font-weight-bold">{{ formatNumber(range.orderCount[0]) }}</span> до <span class="font-weight-bold">{{ formatNumber(range.orderCount[1]) }}</span> шт
            </div>
            <VRangeSlider
              v-model="range.orderCount"
              :step="1"
              :min="props.range.orderCountMin"
              :max="props.range.orderCountMax"
            />
          </div>
          <div>
            <VDivider
              class="mt-3 mb-3"
            />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Оборот от <span class="font-weight-bold">{{ formatNumber(range.turnover[0]) }}</span> до <span class="font-weight-bold">{{ formatNumber(range.turnover[1]) }}</span> шт
            </div>
            <VRangeSlider
              v-model="range.turnover"
              :step="1"
              :min="props.range.turnoverMin"
              :max="props.range.turnoverMax"
            />
          </div>
          <div>
            <VDivider
              class="mt-3 mb-3"
            />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Продавцы от <span class="font-weight-bold">{{ formatNumber(range.seller[0]) }}</span> до <span class="font-weight-bold">{{ formatNumber(range.seller[1]) }}</span>
            </div>
            <VRangeSlider
              v-model="range.seller"
              :step="1"
              :min="props.range.sellerMin"
              :max="props.range.sellerMax"
            />
          </div>
          <div>
            <VDivider
              class="mt-3 mb-3"
            />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Цена от <span class="font-weight-bold">{{ formatNumber(range.price[0]) }}</span> до <span class="font-weight-bold">{{ formatNumber(range.price[1]) }}</span> ₸
            </div>
            <VRangeSlider
              v-model="range.price"
              thumb-label="never"
              :step="1"
              :min="props.range.priceMin"
              :max="props.range.priceMax"
            />
          </div>
          <div>
            <VDivider
              class="mt-3 mb-3"
            />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Отзывы от <span class="font-weight-bold">{{ formatNumber(range.review[0]) }}</span> до <span class="font-weight-bold">{{ formatNumber(range.review[1]) }}</span> шт
            </div>
            <VRangeSlider
              v-model="range.review"
              :step="1"
              :min="props.range.reviewMin"
              :max="props.range.reviewMax"
            />
          </div>
        </VCardText>
      </VCard>
    </PerfectScrollbar>
    <div
      class="pt-3 pb-3 pl-6 pr-6 text-right border-t d-flex justify-space-between align-center"
    >
      <div>
        <VBtn @click="acceptFilters">
          Применить
        </VBtn>
      </div>
      <span
        class="text-link"
        @click="clearFilter"
      >Сбросить фильтр</span>
    </div>
  </VNavigationDrawer>
</template>
