<script setup lang="ts">
import { ref } from 'vue'
import imageAnalitic from '@/assets/images/illustrations/auth-v2-register-multi-steps-illustration.png'
import imageBgAnalitic from '@/assets/images/pages/app-search-header-bg.png'

const filteredItems = computed(() => {
  return items.value.filter((item) => {
    return item.name.toLowerCase().includes(search.value.toLowerCase())
  })
})

const search = ref('')
const items = ref([
  {
    name: "Bioderma Sensibio H2O Make-Up Removing Micelle Solution мицеллярный раствор 500 мл",

    image:
      "https://resources.cdn-kaspi.kz/img/m/p/h00/h9a/85395766345758.png?format=gallery-small",

    price: 7300,

    rating: 4.95,

    text: '123456789',
  },

  {
    name: 'Коляска прогулочная Teknum 198С, черный',

    image:
      'https://resources.cdn-kaspi.kz/img/m/p/h41/h7e/85882928529438.jpg?format=gallery-small',

    price: 31637,

    rating: 5,

    text: '123456789',
  },

  {
    name: 'Детокс комплекс A Brand Complex Coffee LK 280 г',

    image:
      'https://resources.cdn-kaspi.kz/img/m/p/hbe/h5f/86007342596126.jpg?format=gallery-small',

    price: 17999,

    rating: 4.33,

    text: '123456789',
  },

  {
    name: "Трёхколёсный велосипед Wingoffly TR8 красный",
    image:
      "https://resources.cdn-kaspi.kz/img/m/p/hf4/h2c/85899228315678.png?format=gallery-small",

    price:  26900,

    rating:  5,

    text: '123456789',
  },

  {
    name: 'Смарт-часы Xiaomi Watch S1 графитовый-черный',
    image:
      'https://resources.cdn-kaspi.kz/img/m/p/h59/h57/64483908517918.jpg?format=gallery-small',

    price: 60088,

    rating: 4.95,

    text: '123456789',
  },
])

const headers = ref([
  { text: 'Наименование', value: 'name' },
  { text: 'Товар', sortable: false },
  { text: 'Цена', value: 'price' },
  { text: 'Рейтинг', value: 'rating' },
  { text: 'Оборот за 14 дней', value: 'stock' },
])

const width = ref(window.innerWidth)
const isMobile = ref(width.value <= 992)

watchEffect(() => {
  const handleResize = () => {
    width.value = window.innerWidth
    isMobile.value = width.value <= 992
  }

  window.addEventListener('resize', handleResize)

  // Очистка при размонтировании компонента
  return () => {
    window.removeEventListener('resize', handleResize)
  }
})
</script>

<template>
  <section id = 'Analytics'>
  <div v-if="!isMobile">
    <div class="container ml-auto max-w-full mt-20">
      <VCard flat>
        <!-- <v-card-title class="title d-flex align-center pe-2">
          <v-icon v-icon icon="mdi-video-input-component"></v-icon> &nbsp; Find
          a Graphics Card

          <v-spacer></v-spacer>

          <v-text-field
            v-model="search"
            density="compact"
            label="Search"
            prepend-inner-icon="mdi-magnify"
            variant="solo-filled"
            flat
            hide-details
            single-line
          ></v-text-field>
        </v-card-title> -->

        <div class="cont_bg">
          <VCardText
            ><h2 class="header_h2 text-center font-medium text-2xl mt-10">
              Аналитика товаров
            </h2>
          </VCardText>

          <VCardText
            class="header_card d-flex justify-center items-center gap-10"
          >
            <div class="img-girl-container w-36 h-80">
              <VImg class="header_img w-full h-full" :src="imageAnalitic" cover>
              </VImg>
            </div>
            <p class="header_text p-10 text-base w-1/2">
              <span class="text-lg font-medium pb-5 inline-block">
                Наша аналитика благодаря мощному фильтру позволяет находить
                товары по различным параметрам.
              </span>
              <br />
              Например, Вы можете найти товары где: <br />🔸Мало продавцов и
              много продаж <br />🔸Высокий рейтинг и много продаж <br />🔸Пустые
              карточки без продавцов <br />🔸Высокий рейтинг и нет продавцов
              <br />🔸Самые популярные товары в определенной категории
            </p>
          </VCardText>
          <div class="d-flex pb-10 -mt-10">
            <VBtn
              v-if="!isMobile"
              style="width: 300px"
              class="pulse-btn-success m-auto"
              color="success"
              size="large"
              :to="{ name: 'register' }"
            >
              Попробовать бесплатно
            </VBtn>
          </div>
        </div>

        <VDivider />
        <div class="scroll_container">
          <VRow class="row_header">
            <VCol
              v-for="item in headers"
              class="items_header d-flex items-center justify-start p-10"
            >
              <VCardText>
                {{ item.text }}
              </VCardText>
            </VCol>
          </VRow>
          <VDivider />

          <VRow class="row-body" v-for="item in filteredItems" :key="item.name">
            <VCol class="items_name d-flex items-center justify-start p-10">
              <VCardText>
                {{ item.name }}
              </VCardText>
            </VCol>
            <VCol class="items_image justify-start p-10">
              <VCard elevation="2" rounded class="min-w-20 max-w-20">
                <VImg
                  class="items_image max-h-24 max-w-20"
                  :src="item.image"
                  cover
                ></VImg>
              </VCard>
            </VCol>
            <VCol class="items_price d-flex justify-start items-center p-10">
              <VCardText>
                {{ item.price }}
              </VCardText>
            </VCol>
            <VCol class="item_rating p-10 m-auto">
              <div class="items-center justify-start">
                <VRating
                  class="d-flex items-center justify-start"
                  :model-value="item.rating"
                  dense
                  size="xx-small"
                  readonly
                ></VRating>
              </div>
            </VCol>
            <VCol
              class="items_blur text-uppercase blur d-flex items-center justify-start p-10"
              ><VCardText>
                {{ item.text }}
              </VCardText>
            </VCol>
          </VRow>
        </div>
      </VCard>
    </div>
  </div>
  <div v-else>
    <div class="container ml-auto max-w-full mt-20">
      <VCard flat class="pb-20">
        <div class="cont_bg">
          <VCardText
            ><h2 class="header_h2 text-center font-medium text-2xl mt-10">
              Аналитика товаров
            </h2>
          </VCardText>

          <VCardText class="d-flex justify-center items-center mb-2">
            <p class="header_text p-10">
              <span class="text-lg font-medium pb-5 inline-block">
                Наша аналитика благодаря мощному фильтру позволяет находить
                товары по различным параметрам.
              </span>
              <br />
              Например, Вы можете найти товары где: <br />🔸Мало продавцов и
              много продаж <br />🔸Высокий рейтинг и много продаж <br />🔸Пустые
              карточки без продавцов <br />🔸Высокий рейтинг и нет продавцов
              <br />🔸Самые популярные товары в определенной категории
            </p>
          </VCardText>
          <div class="d-flex pb-10 -mt-10">
            <VBtn
              style="width: 300px"
              class="pulse-btn-success m-auto"
              color="success"
              size="large"
              :to="{ name: 'register' }"
            >
              Попробовать бесплатно
            </VBtn>
          </div>
        </div>

        <VDivider />
        <div class="d-flex justify-center flex-column align-center gap-20 mt-10">
          <div
            v-for="item in filteredItems"
            class="auth-bg w-full max-w-sm border border-gray-200 rounded-lg shadow"
          >
            <a href="#">
              <img
                class="p-8 rounded-t-lg w-45 bg-cover m-auto"
                :src="item.image"
                alt="product image"
              />
            </a>
            <div class="px-5 pb-5">
              <a href="#">
                <h5 class="header_h2 font-medium text-2xl">
                  {{ item.name }}
                </h5>
              </a>
              <div class="flex items-center mt-2.5 mb-5">
                <VRating
                  class="d-flex items-center justify-start"
                  :model-value="item.rating"
                  dense
                  size="xx-small"
                  readonly
                ></VRating>
                <span
                  class="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded dark:bg-blue-200 dark:text-blue-800 ms-3"
                  >{{ item.rating }}.0</span
                >
              </div>
              <div class="flex items-center justify-between">
                <span class="header_h2 text-2xl font-bold">{{
                  item.price
                }}</span>
              </div>
              <div
                class="flex items-center justify-between text-lg font-medium pb-5 inline-block"
              >
                Оборот:
                <div class="items_blur text-uppercase d-flex items-center">
                  <VCardText class="blur"> {{ item.text }} </VCardText>₸
                </div>
              </div>
            </div>
          </div>
        </div>
      </VCard>
    </div>
  </div>
</section>
</template>

<style scoped>
.cont_bg {
  background-image: url('@/assets/images/pages/app-search-header-bg.png');
  background-size: cover; /* Ensures the image covers the entire container */
}

/* .img_bg_analytic {
  height: 100% !important;
  width: 100% !important;
} */
</style>
