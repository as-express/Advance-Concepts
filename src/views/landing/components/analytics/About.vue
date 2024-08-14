<script lang="ts" setup>
import Filters from '@/assets/images/landing/analytics/filters3.png'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import formatUtils from '@/shared/format.utils'
import { VForm } from 'vuetify/components'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'

const { formatNumber } = formatUtils()

const filters = ref([
  {
    label: 'Категория',
    key: 'category',
    items: [
      {
        key: 'Автоаксессуары',
        doc_count: 31,
      },
      {
        key: 'Автозапчасти',
        doc_count: 16265,
      },
      {
        key: 'Автотовары',
        doc_count: 454701,
      },
      {
        key: 'Автоэлектроника',
        doc_count: 291,
      },
      {
        key: 'Аксессуары',
        doc_count: 216204,
      },
      {
        key: 'Аптека',
        doc_count: 70732,
      },
      {
        key: 'Бытовая техника',
        doc_count: 62940,
      },
      {
        key: 'Детские товары',
        doc_count: 177125,
      },
      {
        key: 'Досуг, книги',
        doc_count: 266071,
      },
      {
        key: 'Канцелярские товары',
        doc_count: 49198,
      },
      {
        key: 'Компьютеры',
        doc_count: 545348,
      },
      {
        key: 'Красота и здоровье',
        doc_count: 210911,
      },
      {
        key: 'Мебель',
        doc_count: 450361,
      },
      {
        key: 'Обувь',
        doc_count: 106722,
      },
      {
        key: 'Одежда',
        doc_count: 302318,
      },
      {
        key: 'Подарки, товары для праздников',
        doc_count: 53339,
      },
      {
        key: 'Продукты питания',
        doc_count: 22339,
      },
      {
        key: 'Спорт, туризм',
        doc_count: 223583,
      },
      {
        key: 'Строительство, ремонт',
        doc_count: 299710,
      },
      {
        key: 'ТВ, Аудио, Видео',
        doc_count: 37126,
      },
      {
        key: 'Телефоны и гаджеты',
        doc_count: 85944,
      },
      {
        key: 'Товары для дома и дачи',
        doc_count: 629354,
      },
      {
        key: 'Товары для животных',
        doc_count: 40894,
      },
      {
        key: 'Украшения',
        doc_count: 601452,
      },
    ],
    brand: [],
  },
])

const selectedFilters = ref({})

const ps = ref()
const isShowFilter = ref(5)

const showFilter = (index: number) => {
  if (isShowFilter.value === index) isShowFilter.value = null
  else isShowFilter.value = index

  setTimeout(() => {
    ps.value.update()
  }, 10)
}

const deleteBrandFromFilter = (brandId: number) => {
  const index = selectedFilters.value.brand.findIndex(
    (brand) => brandId === brand.id,
  )

  if (index !== -1) selectedFilters.value.brand.splice(index, 1)
}

const foundBrands = ref()
const formData = ref({ brandQuery: '' })
const isPreloader = ref(false)

const range = ref({
  sellerMin: 0,
  sellerMax: 218,
  priceMin: 0,
  priceMax: 5000000,
  reviewMin: 0,
  reviewMax: 200,
  orderCountMin: 0,
  orderCountMax: 787,
  turnoverMin: 0,
  turnoverMax: 110000000,
  orderCount: [0, 787],
  turnover: [0, 110000000],
  seller: [0, 218],
  price: [0, 5000000],
  review: [0, 200],
})

const handleClick = () => {}
</script>

<template>
  <section class="auth-wrapper auth-bg">
    <div class="layout-page-content pb-0 pt-0 pa-important">
      <div class="text-center mb-16">
        <div class="text-md-h4 text-h5 font-weight-bold">
          В чем ценность аналитики?
        </div>
      </div>
      <div
        class="rounded-lg media pa-important-2 w-100 mb-100 ms-0 d-flex align-center justify-center gap-20"
      >
        <div class="phone-graphic">
          <div class="phone-case">
            <div class="phone-container-outer">
              <div class="phone-container-inner">
                <!-- <img :src="Filters" alt="" /> -->
                <div class="d-flex align-center pa-3 pb-4">
                  <h6 class="text-sm text-black">Фильтр</h6>

                  <VSpacer />
                  <div class="cursor-pointer">
                    <VBtn
                      variant="tonal"
                      color="surface"
                      icon
                      size="25"
                      class="rounded"
                    >
                      <VIcon size="18" icon="tabler-x" color="black" />
                    </VBtn>
                  </div>
                </div>
                <PerfectScrollbar
                  ref="ps"
                  :options="{ wheelPropagation: false }"
                  class="h-100"
                >
                  <VCard class="mt-n4 bg-white text-black" flat>
                    <VCardText>
                      <div v-for="(filter, index) in filters" :key="index">
                        <VDivider v-if="index !== 0" class="mt-3 mb-3" />
                        <div class="mb-2 text-subtitle-2 text-black">
                          {{ filter.label }}
                        </div>
                        <div v-if="filter?.items?.length > 0">
                          <VCheckbox
                            v-for="(item, itemIndex) in filter?.items"
                            :key="itemIndex"
                            v-model="selectedFilters[item.key]"
                            density="compact"
                            :value="item.key"
                            :class="
                              itemIndex < 5 || isShowFilter === index
                                ? `d-block`
                                : 'd-none'
                            "
                          >
                            <template #label>
                              <div class="text-sm">
                                <span class="text-black">{{ item.key }}</span>
                                <span class="text-gray-500">
                                  ({{ item.doc_count }})</span
                                >
                              </div>
                            </template>
                          </VCheckbox>
                        </div>
                        <div v-else class="text-sm text-black">Не найдено</div>
                        <div
                          v-if="filter.items?.length > 5"
                          class="text-primary cursor-pointer text-caption mt-1"
                          @click="showFilter(index)"
                        >
                          {{
                            isShowFilter === index ? 'Скрыть' : 'Показать еще'
                          }}
                        </div>
                      </div>
                      <div>
                        <VDivider class="mt-2" />

                        <div class="mb-2 text-black">Бренды</div>
                        <div class="mt-2 mb-4 flex flex-wrap gap-3">
                          <div
                            v-for="activeBrand in selectedFilters.brand"
                            class="rounded border border-slate-300 py-1 px-2 text-xs font-bold flex items-center gap-2 text-black"
                            @click="deleteBrandFromFilter(activeBrand.id)"
                          >
                            {{ activeBrand }}
                            <VIcon size="12" icon="tabler-x" />
                          </div>
                        </div>
                        <div ref="refVForm">
                          <div class="mt-3 flex gap-2">
                            <VTextField
                              v-model="formData.brandQuery"
                              label="Название бренда"
                              hint="Например: apple"
                            />
                            <SubmitBtn
                              class="d-flex justify-center align-center py-5"
                              icon="tabler-search"
                              size="small"
                              :preloader="isPreloader"
                              :icon-size="22"
                              :no-text="true"
                              @click="handleClick"
                            />
                          </div>
                        </div>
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
                                <span class="text-secondary">{{
                                  item.brandName
                                }}</span>
                              </div>
                            </template>
                          </VCheckbox>
                        </div>
                        <VDivider class="mt-3 mb-3" />
                        <div
                          class="mb-2 text-black text-sm font-weight-regular"
                        >
                          Продажи от
                          <span class="font-weight-bold">{{
                            formatNumber(range.orderCount[0])
                          }}</span>
                          до
                          <span class="font-weight-bold">{{
                            formatNumber(range.orderCount[1])
                          }}</span>
                          шт
                        </div>
                        <VRangeSlider
                          thumb-size="10"
                          v-model="range.orderCount"
                          :step="1"
                          :min="range.orderCountMin"
                          :max="range.orderCountMax"
                        />
                      </div>
                      <div>
                        <VDivider class="mt-3 mb-3" />
                        <div
                          class="mb-2 text-black text-sm font-weight-regular"
                        >
                          Оборот от
                          <span class="font-weight-bold">{{
                            formatNumber(range.turnover[0])
                          }}</span>
                          до
                          <span class="font-weight-bold">{{
                            formatNumber(range.turnover[1])
                          }}</span>
                        </div>
                        <VRangeSlider
                          thumb-size="10"
                          class="z-index-100"
                          v-model="range.turnover"
                          :step="1"
                          :min="range.turnoverMin"
                          :max="range.turnoverMax"
                        />
                      </div>
                      <div>
                        <VDivider class="mt-3 mb-3" />
                        <div
                          class="mb-2 text-black text-sm font-weight-regular"
                        >
                          Продавцы от
                          <span class="font-weight-bold">{{
                            formatNumber(range.seller[0])
                          }}</span>
                          до
                          <span class="font-weight-bold">{{
                            formatNumber(range.seller[1])
                          }}</span>
                        </div>
                        <VRangeSlider
                          thumb-size="10"
                          v-model="range.seller"
                          :step="1"
                          :min="range.sellerMin"
                          :max="range.sellerMax"
                        />
                      </div>
                      <div>
                        <VDivider class="mt-3 mb-3" />
                        <div
                          class="mb-2 text-black text-sm font-weight-regular"
                        >
                          Цена от
                          <span class="font-weight-bold">{{
                            formatNumber(range.price[0])
                          }}</span>
                          до
                          <span class="font-weight-bold">{{
                            formatNumber(range.price[1])
                          }}</span>
                          ₸
                        </div>
                        <VRangeSlider
                          thumb-size="10"
                          v-model="range.price"
                          thumb-label="never"
                          :step="1"
                          :min="range.priceMin"
                          :max="range.priceMax"
                        />
                      </div>
                      <div class="mb-20">
                        <VDivider class="mt-3 mb-3" />
                        <div
                          class="mb-2 text-black text-sm font-weight-regular"
                        >
                          Отзывы от
                          <span class="font-weight-bold">{{
                            formatNumber(range.review[0])
                          }}</span>
                          до
                          <span class="font-weight-bold">{{
                            formatNumber(range.review[1])
                          }}</span>
                          шт
                        </div>
                        <VRangeSlider
                          thumb-size="10"
                          v-model="range.review"
                          :step="1"
                          :min="range.reviewMin"
                          :max="range.reviewMax"
                        />
                      </div>
                    </VCardText>
                  </VCard>
                </PerfectScrollbar>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center mb-16">
          <div class="text-md-h4 text-h5 font-weight-bold">
            Гибкие фильтры 🔍
          </div>
          <div class="mt-6 text-secondary font-weight-semibold text-start">
            Наши мощные и разнообразные фильтры позволяют вам <br />
            легко находить товары, которые cоответствуют именно <br />
            вашим требованиям.
          </div>
          <div
            class="mt-6 mb-10 text-secondary font-weight-semibold text-start"
          >
            Будь то цена, категория или популярность, мы предоставим <br />
            вам все инструменты для эффективного поиска. Откройте <br />
            для себя идеальные товары быстро и удобно!
          </div>
          <div class="text-center mt-5 h-16">
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2 w-64">
              Подключить
            </VBtn>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.main-block {
  min-block-size: 100vh;
}

.sellers {
  width: 320px;
  overflow: hidden;
}
.seller-list {
  width: 310px;
  position: absolute;
  overflow: hidden;
  top: 0;
}
.seller-item {
  background: white;
  border-top: 1px solid #e5e5e5;
  color: black;
}

.seller-item button {
  background: #0089d0 !important;
  box-shadow: none !important;
  border-radius: 2px;
}

.delivery-info {
  font-size: 65%;
}

.seller-title {
  font-size: 90%;
  opacity: 1;
  color: black;
}
.promo-price {
  background: #f8d347;
}
.text-minimal {
  font-size: 0.65rem !important;
}

.fade-enter-active,
.fade-leave-active {
  background-color: #e5ff61;
  -webkit-transition: background-color 300ms linear;
  -ms-transition: background-color 300ms linear;
  transition: background-color 300ms linear;
}
.smile-shaking {
  font-size: 1.2rem;
  animation: vertical-shaking 0.7s infinite;
}

.cursor-pointer:hover {
  cursor: pointer !important;
}

@keyframes vertical-shaking {
  0% {
    transform: translateY(0);
  }
  25% {
    transform: translateY(2px);
  }
  50% {
    transform: translateY(-2px);
  }
  75% {
    transform: translateY(2px);
  }
  100% {
    transform: translateY(0);
  }
}

body {
  background-repeat: repeat;
}

.phone-graphic {
  position: relative;
  width: 330px;
}
.phone-case {
  box-shadow: inset 3px 3px 8px #82dcff, inset 0 0 3px #082049,
    inset -3px -3px 8px 0px #002094, 6px 10px 15px #0000006b;
  border-radius: 50px;
  background: #138ac9;
  width: 330px;
  padding: 10px;
}
.phone-case:before {
  content: '';
  position: absolute;
  background: #138ac9;
  width: 5px;
  height: 30px;
  left: -5px;
  top: 140px;
  border-top-left-radius: 5px;
  border-bottom-left-radius: 5px;
  box-shadow: inset 4px 0px 2px #45b1ea;
}
.phone-case:after {
  content: '';
  position: absolute;
  background: #138ac9;
  width: 5px;
  height: 70px;
  left: 330px;
  top: 150px;
  border-top-right-radius: 5px;
  border-bottom-right-radius: 5px;
  box-shadow: inset 1px 0 4px #052152, inset -2px 3px 5px #2c9fdc,
    10px 10px 15px #0000006b;
}
.phone-container-outer {
  position: relative;
  border: 1px solid #8f8f8f;
  border-radius: 40px;
  box-shadow: inset 1px 1px 10px #ddd, inset 1px 1px 3px #8f8f8f,
    0 0 6px #1059a5;
  background-color: #000;
}
.phone-container-inner {
  position: relative;
  background: #fff;
  margin: 13px;
  border-radius: 30px;
  overflow: hidden;
  height: 573px;
}
.phone-container-outer:after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 300px;
  height: 450px;
  background: linear-gradient(
    130deg,
    rgba(255, 255, 255, 0.35) 0%,
    rgba(255, 255, 255, 0.2) 25%,
    rgba(255, 255, 255, 0) 25%
  );
  z-index: -1;
  border-radius: 40px;
}
.phone-container-inner:before {
  content: '';
  position: absolute;
  top: 0;
  background-color: #000;
  width: 110px;
  height: 17px;
  left: calc(50% - 55px);
  border-radius: 0 0 20px 20px;
  z-index: 2;
}

.phone-sellers {
  height: 520px;
}

@media (min-width: 960px) {
  .auth-bg {
    margin-top: 108px;
  }
}
@media (max-width: 959px) {
  .auth-bg {
    margin-top: 20px;
    background-color: transparent;
  }
  .phone-graphic {
    padding-top: 30px;
    padding-bottom: 30px;
  }
  .auth-footer-mask {
    display: none;
  }
}

@media (max-width: 959px) {
  .media {
    flex-direction: column;
  }
}
</style>

<style lang="scss">
@use '@core/scss/template/pages/page-auth.scss';
</style>
