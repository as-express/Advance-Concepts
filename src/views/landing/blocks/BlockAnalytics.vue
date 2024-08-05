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
    name: 'Смартфон Apple iPhone 13 Pro 512Gb зеленый',

    image:
      'https://resources.cdn-kaspi.kz/img/m/p/ha4/h7c/64385856700446.jpg?format=gallery-small',

    price: `${557_247}₸`,

    rating: 5,

    text: '123456789',
  },

  {
    name: 'Смартфон Apple iPhone 12 mini 128Gb синий',

    image:
      'https://resources.cdn-kaspi.kz/img/m/p/hb5/hc2/64084263043102.jpg?format=gallery-small',

    price: `${339_000}₸`,

    rating: 4,

    text: '123456789',
  },

  {
    name: 'Планшет Apple iPad 2022 Wi-Fi + Cellular 10.9 дюйм 4 Гб/64 Гб серебристый',

    image:
      'https://resources.cdn-kaspi.kz/img/m/p/hba/hfb/64867161243678.jpg?format=gallery-small',

    price: `${260_000}₸`,

    rating: 3,

    text: '123456789',
  },

  {
    name: 'Смартфон Apple iPhone 11 Pro 256Gb зеленый',

    image:
      'https://resources.cdn-kaspi.kz/img/m/p/h86/h01/63842143141918.jpg?format=gallery-small',

    price: `${399_999}₸`,

    rating: 4,

    text: '123456789',
  },

  {
    name: 'Смартфон Apple iPhone 15 128Gb желтый',

    image:
      'https://resources.cdn-kaspi.kz/img/m/p/h7a/h3f/86303338397726.jpg?format=gallery-small',

    price: `${397_871}₸`,

    rating: 4,

    text: '123456789',
  },
])

const headers = ref([
  { text: 'Наименование', value: 'name' },
  { text: 'Товар', sortable: false },
  { text: 'Цена', value: 'price' },
  { text: 'Рейтинг', value: 'rating' },
  { text: 'Оборот-месяц', value: 'stock' },
])
</script>

<template>
  <div class="container ml-auto max-w-full mt-20">
    <v-card flat>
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
      <div>
        <v-img
          class="img_bg_analytic absolute w-full h-auto"
          :src="imageBgAnalitic"
        ></v-img>
      </div>

      <VCardText
        ><h2 class="header_h2 text-center font-medium text-2xl mt-10">
          Аналитика товаров
        </h2>
      </VCardText>

      <VCardText
        class="header_card p-10 d-flex justify-center items-center gap-10 mb-2"
      >
        <div class="img-girl-container w-36 h-80">
          <v-img class="header_img w-full h-full" :src="imageAnalitic" cover>
          </v-img>
        </div>
        <p class="header_text p-10 text-base w-1/2">
          <span class="text-lg font-medium pb-5 inline-block">
            Наша аналитика благодаря мощному фильтру позволяет находить товары
            по различным параметрам.
          </span>
          <br />
          Например, Вы можете найти товары где: <br />🔸Мало продавцов и много
          продаж <br />🔸Высокий рейтинг и много продаж <br />🔸Пустые карточки
          без продавцов <br />🔸Высокий рейтинг и нет продавцов <br />🔸Самые
          популярные товары в определенной категории
        </p>
      </VCardText>

      <v-divider></v-divider>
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
      <v-divider></v-divider>

        <VRow class="row-body" v-for="item in filteredItems" :key="item.name">
          <VCol class="items_name d-flex items-center justify-start p-10">
            <VCardText>
              {{ item.name }}
            </VCardText>
          </VCol>
          <VCol class="items_image justify-start p-10">
            <v-card elevation="2" rounded class="min-w-20 max-w-20">
              <v-img
                class="items_image max-h-24 max-w-20"
                :src="item.image"
                cover
              ></v-img>
            </v-card>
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
                color="orange darken-2"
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
    </v-card>
  </div>
</template>

<style scoped>
@media (max-width: 1200px) {
}

@media (max-width: 992px) {
}

@media (max-width: 768px) {
}

@media (max-width: 576px) {
  .container {
    max-width: 100%;
  }
  .header_card {
    display: flex;
    padding: 10px;
    gap: 0;
    /* flex-direction: column; */
  }
  .header_h2 {
    margin-bottom: 30px;
  }
  .header_text {
    font-size: small;
    text-align: left;
    width: 100%;
    padding: 1.5rem;
  }
  /* .img_bg_analytic{
    height: 100px;
    width: 100px;
  } */
  .header_iAmg {
    width: 250px;
    margin: 0 auto;
  }
  .img-girl-container {
    width: 35%;
    height: 100%;
  }
  .scroll_container {
    overflow-x: auto;
    overflow-y: hidden;
  }
  .title {
    font-size: small;
  }
  .row_header {
    flex-wrap: nowrap !important;
  }
  .row-body {
    flex-wrap: nowrap !important;
  }
  .items_header {
    min-width: 50%;
  }
  .items_name {
    min-width: 50%;
  }
  .items_image {
    min-width: 50%;
    margin: auto;
    align-items: center;
    justify-content: center;
  }
  .items_price {
    min-width: 50%;
  }
  .item_rating {
    min-width: 50%;

    font-size: 10px;
  }
  .item_rating {
    width: 128px;
  }
  .items_blur {
    min-width: 50%;
  }
}
</style>
