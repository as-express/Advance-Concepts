<script setup lang="ts">
import { ref } from 'vue';

const search = ref('')
const items = ref([
  {
    name: 'Nebula GTX 3080',
    image: '1.png',
    price: 699.99,
    rating: 5,
    stock: true,
  },
  {
    name: 'Galaxy RTX 3080',
    image: '2.png',
    price: 799.99,
    rating: 4,
    stock: false,
  },
  {
    name: 'Orion RX 6800 XT',
    image: '3.png',
    price: 649.99,
    rating: 3,
    stock: true,
  },
  {
    name: 'Vortex RTX 3090',
    image: '4.png',
    price: 1499.99,
    rating: 4,
    stock: true,
  },
  {
    name: 'Cosmos GTX 1660 Super',
    image: '5.png',
    price: 299.99,
    rating: 4,
    stock: false,
  },
])

const headers = ref([
  { text: 'Image', sortable: false },
  { text: 'Name', value: 'name' },
  { text: 'Price', value: 'price' },
  { text: 'Rating', value: 'rating' },
  { text: 'Stock', value: 'stock' },
])

</script>

<template>
  <v-card flat>
    <v-card-title class="d-flex align-center pe-2">
      <v-icon icon="mdi-video-input-component"></v-icon> &nbsp; Find a Graphics
      Card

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
    </v-card-title>

    <v-divider></v-divider>

    <VTable class="w-full"
      v-model:search="search"
      :items="items"
      :headers="headers"
      :search-options="{ debounce: 500 }"
      :item-key="'name'"
    >
      <template v-slot:item="{ item }">
        <VRow>
          <VCol>
            <v-card class="my-2" elevation="2" rounded>
              <v-img
                :src="`https://cdn.vuetifyjs.com/docs/images/graphics/gpus/${item.image}`"
                height="64"
                cover
              ></v-img>
            </v-card>
          </VCol>
          <VCol>{{ item.name }}</VCol>
          <VCol>{{ item.price }}</VCol>
          <VCol>
            <v-rating
              :model-value="item.rating"
              color="orange darken-2"
              dense
              size="small"
              readonly
            ></v-rating>
          </VCol>
          <VCol>
            <div class="text-end">
              <v-chip
                :color="item.stock ? 'green' : 'red'"
                :text="item.stock ? 'In stock' : 'Out of stock'"
                class="text-uppercase"
                size="small"
                label
              ></v-chip>
            </div>
          </VCol>
        </VRow>
      </template>
    </VTable>
  </v-card>
</template>
