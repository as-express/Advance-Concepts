<script setup lang="ts">
import { PerfectScrollbar } from 'vue3-perfect-scrollbar';
import formatUtils from '@/shared/format.utils';
import { VForm } from 'vuetify/components'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue';
import senderRequest, { RequestResult } from '@/shared/request';
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

const { sendGet } = senderRequest()
const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const { formatNumber } = formatUtils()
const refVForm = ref<VForm>()
const topCategory = ref('')
interface Props {
  topCategory: string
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

watch(() => props.topCategory, () => {
  clearFilter()
});

watch(props, () => {

  if (props.topCategory !== topCategory.value) {
    topCategory.value = props.topCategory
    selectedRange.value = {
      seller: [null, null],
      price: [null, null],
      review: [null, null],
      orderCount: [null, null],
      turnover: [null, null],
    }
  }
  selectedFilters.value = props.selectedFilters

  range.value = {
    seller: [props.range.sellerMin, props.range.sellerMax],
    price: [props.range.priceMin, props.range.priceMax],
    review: [props.range.reviewMin, props.range.reviewMax],
    orderCount: [props.range.orderCountMin, props.range.orderCountMax],
    turnover: [props.range.turnoverMin, props.range.turnoverMax],
  };

  const keys = ['seller', 'price', 'review', 'orderCount', 'turnover'];

  keys.forEach((key) => {
    const minKey = `${key}Min`;
    const maxKey = `${key}Max`;

    selectedRange.value[key][0] = selectedRange.value[key][0] && props.range[minKey] > selectedRange.value[key][0] ? null : selectedRange.value[key][0];
    selectedRange.value[key][1] = selectedRange.value[key][1] && props.range[maxKey] < selectedRange.value[key][1] ? null : selectedRange.value[key][1];

    if (selectedRange.value[key][0] !== null) range.value[key][0] = selectedRange.value[key][0];
    if (selectedRange.value[key][1] !== null) range.value[key][1] = selectedRange.value[key][1];
  });

});


// watch(selectedFilters.value, () => {
//   emit('updateFilters', selectedFilters.value)
// })

const ps = ref()
const isShowFilter = ref()
const foundBrands = ref()
const formData = ref({ brandQuery: ''})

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

const selectedRange = ref<{
  seller: [number | null, number | null];
  price: [number | null, number | null];
  review: [number | null, number | null];
  orderCount: [number | null, number | null];
  turnover: [number | null, number | null];
}>({
  seller: [null, null],
  price: [null, null],
  review: [null, null],
  orderCount: [null, null],
  turnover: [null, null],
});

const acceptFilters = () => {
  const defaultValues = {
    seller: [props.range.sellerMin, props.range.sellerMax],
    price: [props.range.priceMin, props.range.priceMax],
    review: [props.range.reviewMin, props.range.reviewMax],
    orderCount: [props.range.orderCountMin, props.range.orderCountMax],
    turnover: [props.range.turnoverMin, props.range.turnoverMax],
  };

  const ranges = Object.keys(defaultValues).reduce((acc, key) => {
    acc[key] = [
      selectedRange.value[key][0] ?? defaultValues[key][0],
      selectedRange.value[key][1] ?? defaultValues[key][1],
    ];
    return acc;
  }, {});
  emit('updateRange', ranges);
}


const clearFilter = () => {
  emit('clearFilter')
  range.value = {
    seller: [props.range.sellerMin, props.range.sellerMax],
    price: [props.range.priceMin, props.range.priceMax],
    review: [props.range.reviewMin, props.range.reviewMax],
    orderCount: [props.range.orderCountMin, props.range.orderCountMax],
    turnover: [props.range.turnoverMin, props.range.turnoverMax],
  }
  selectedRange.value = {
    seller: [null, null],
    price: [null, null],
    review: [null, null],
    orderCount: [null, null],
    turnover: [null, null],
  }
}

const deleteBrandFromFilter = (brandId: number) => {
  const index = props.selectedFilters.brand.findIndex(brand => brandId === brand.id);
  
  if (index !== -1) props.selectedFilters.brand.splice(index, 1);
}


const onSubmitBrand = async () => {
  const { requestStatus, data } = <RequestResult> await sendGet('product-analytics/get-brands', {brandName: formData.value.brandQuery})
  if(requestStatus) foundBrands.value = data;
}

const updateCustomRange = (rangeType: any) => {
  const minKey = `${rangeType}Min`;
  const maxKey = `${rangeType}Max`;
  selectedRange.value[rangeType][0] = props.range[minKey] !== range.value[rangeType][0]
    ? range.value[rangeType][0]
    : null;
  selectedRange.value[rangeType][1] = props.range[maxKey] !== range.value[rangeType][1]
    ? range.value[rangeType][1]
    : null;
};

const incrementRangeValue = (field: string, index: number) => {
  if (range.value[field][index] < props.range[`${field}Max`]) {
    range.value[field][index]++;
    selectedRange.value[field][index] = range.value[field][index]
  }
};

const decrementRangeValue = (field: string, index: number) => {
  if (range.value[field][index] > props.range[`${field}Min`]) {
    range.value[field][index]--;
    selectedRange.value[field][index] = range.value[field][index]
  }
};

</script>

<template>
  <VNavigationDrawer touchless temporary :width="428" location="end" class="scrollable-content" :model-value="props.isDrawerOpen" @touchmove.prevent
    @update:model-value="handleDrawerModelValueUpdate">
    <div v-if="props.isPreloader" class="d-flex position-absolute w-100 h-100 justify-center" style="z-index:1;">
        <div class="position-absolute w-100 h-100 bg-var-theme-background" style="opacity:0.7" />
        <PreloaderCircular />
      </div>
    <div class="d-flex align-center pa-6 pb-4">
      <h6 class="text-h6">
        Фильтр
      </h6>

      <VSpacer />
      <VBtn variant="tonal" color="default" icon size="32" class="rounded" @click="closeNavigationDrawer">
        <VIcon size="18" icon="tabler-x" />
      </VBTn>
    </div>

    <PerfectScrollbar ref="ps" :options="{ wheelPropagation: false }" class="h-100">
      <VCard class="mt-n4" flat>
        <VCardText>
          <div v-for="(filter, index) in props.filters" :key="index">
            <VDivider v-if="index !== 0" class="mt-3 mb-3"/>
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
                    <span class="text-secondary">{{ item.key }}</span> 
                    <span v-if="filter.key !== 'categoryType' && filter.key !== 'brandType'" class="text-disabled">
                      ({{ item.doc_count }})
                    </span>
                  </div>
                </template>
              </VCheckbox>
            </div>
            <div v-else class="text-sm text-secondary">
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
            <VDivider class="mt-3 mb-3" />

            <div class="mb-2 text-subtitle-2">Бренды</div>
            <div class="mt-2 mb-4 flex flex-wrap gap-3">
              <div 
                v-for="activeBrand in selectedFilters.brand" 
                class="rounded border border-slate-300 py-1 px-2 text-xs font-bold flex items-center gap-2"
                @click="deleteBrandFromFilter(activeBrand.id)"
              >
                {{activeBrand}} <VIcon size="12" icon="tabler-x" />
              </div>
              
            </div>
            <VForm ref="refVForm" @submit.prevent="onSubmitBrand">
              <div class="mt-3 flex gap-2">
                <VTextField v-model="formData.brandQuery" label="Напишите название бренда" hint="Например: apple" />
                <SubmitBtn icon="tabler-search" :preloader="isPreloader" :icon-size="22" :no-text="true" />
              </div>
                
            </VForm>
            <div class="h-max max-h-44 overflow-y-auto mt-3">
              <VCheckbox
                v-for="(item, itemIndex) in foundBrands" 
                :key="itemIndex"
                v-model="selectedFilters.brand"
                density="compact"
                :value="item.brandName"
              >
                <template #label>
                  <div class="text-sm">
                    <span class="text-secondary">{{ item.brandName }}</span>
                  </div>
                </template>
              </VCheckbox>
            </div>
            <VDivider class="mt-3 mb-3" />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Продажи от <span class="font-weight-bold">{{ formatNumber(range.orderCount[0]) }}</span> до <span
                class="font-weight-bold">{{ formatNumber(range.orderCount[1]) }}</span> шт
            </div>
            <div class="d-flex align-center gap-2">
              <VBtn  icon @click="decrementRangeValue('orderCount', 0)" size="small" density="compact">
                <VIcon >tabler-minus</VIcon>
              </VBtn>
              <VBtn  icon @click="incrementRangeValue('orderCount', 0)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
              <VRangeSlider v-model="range.orderCount" :step="1" :min="props.range.orderCountMin"
                :max="props.range.orderCountMax" @update:modelValue="() => {
                updateCustomRange('orderCount');
              }" />
                <VBtn  icon @click="decrementRangeValue('orderCount', 1)" size="small" density="compact">
                  <VIcon>tabler-minus</VIcon>
                </VBtn>
                <VBtn  icon @click="incrementRangeValue('orderCount', 1)" size="small" density="compact">
                  <VIcon>tabler-plus</VIcon>
                </VBtn>
            </div>
          </div>
          <div>
            <VDivider class="mt-3 mb-3" />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Оборот от <span class="font-weight-bold">{{ formatNumber(range.turnover[0]) }}</span> до <span
                class="font-weight-bold">{{ formatNumber(range.turnover[1]) }}</span> 
            </div>
            <div class="d-flex align-center gap-2">
              <VBtn  icon @click="decrementRangeValue('turnover', 0)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn icon @click="incrementRangeValue('turnover', 0)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
              <VRangeSlider v-model="range.turnover" :step="1" :min="props.range.turnoverMin"
                :max="props.range.turnoverMax" @update:modelValue="() => {
                updateCustomRange('turnover');
              }" />
              <VBtn  icon @click="decrementRangeValue('turnover', 1)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn icon @click="incrementRangeValue('turnover', 1)" size="small"density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
            </div>
          </div>
          <div>
            <VDivider class="mt-3 mb-3" />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Продавцы от <span class="font-weight-bold">{{ formatNumber(range.seller[0]) }}</span> до <span
                class="font-weight-bold">{{ formatNumber(range.seller[1]) }}</span>
            </div>
            <div class="d-flex align-center gap-2">
              <VBtn  icon @click="decrementRangeValue('seller', 0)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn  icon @click="incrementRangeValue('seller', 0)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
              <VRangeSlider v-model="range.seller" :step="1" :min="props.range.sellerMin" :max="props.range.sellerMax"
              @update:modelValue="() => {
                updateCustomRange('seller');
              }" />
              <VBtn  icon @click="decrementRangeValue('seller', 1)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn  icon @click="incrementRangeValue('seller', 1)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
            </div>
          </div>
          <div>
            <VDivider class="mt-3 mb-3" />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Цена от <span class="font-weight-bold">{{ formatNumber(range.price[0]) }}</span> до <span
                class="font-weight-bold">{{ formatNumber(range.price[1]) }}</span> ₸
            </div>
            <div class="d-flex align-center gap-2">
              <VBtn  icon @click="decrementRangeValue('price', 0)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn  icon @click="incrementRangeValue('price', 0)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
              <VRangeSlider v-model="range.price" thumb-label="never" :step="1" :min="props.range.priceMin"
                :max="props.range.priceMax" @update:modelValue="() => {
                updateCustomRange('price');
              }" />
              <VBtn  icon @click="decrementRangeValue('price', 1)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn  icon @click="incrementRangeValue('price', 1)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
            </div>
          </div>
          <div>
            <VDivider class="mt-3 mb-3" />
            <div class="mb-2 text-subtitle-2 font-weight-regular">
              Отзывы от <span class="font-weight-bold">{{ formatNumber(range.review[0]) }}</span> до <span
                class="font-weight-bold">{{ formatNumber(range.review[1]) }}</span> шт
            </div>
            <div class="d-flex align-center gap-2">
              <VBtn  icon @click="decrementRangeValue('review', 0)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn  icon @click="incrementRangeValue('review', 0)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
              <VRangeSlider v-model="range.review" :step="1" :min="props.range.reviewMin" :max="props.range.reviewMax"
              @update:modelValue="() => {
                updateCustomRange('review');
              }" />
              <VBtn  icon @click="decrementRangeValue('review', 1)" size="small" density="compact">
                <VIcon>tabler-minus</VIcon>
              </VBtn>
              <VBtn  icon @click="incrementRangeValue('review', 1)" size="small" density="compact">
                <VIcon>tabler-plus</VIcon>
              </VBtn>
            </div>
          </div>
        </VCardText>
      </VCard>
    </PerfectScrollbar>
    <div class="pt-3 pb-3 pl-6 pr-6 text-right border-t d-flex justify-space-between align-center">
      <div>
        <VBtn @click="acceptFilters">
          Применить
        </VBtn>
      </div>
      <span class="text-link" @click="clearFilter">Сбросить фильтр</span>
    </div>
  </VNavigationDrawer>
</template>
