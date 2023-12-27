<script lang="ts" setup>
const files = [
  {
    color: 'blue',
    icon: 'tabler-clipboard-text',
    subtitle: 'Jan 20, 2014',
    title: 'Vacation itinerary',
  },
  {
    color: 'amber',
    icon: 'tabler-device-mobile-rotated',
    subtitle: 'Jan 10, 2014',
    title: 'Kitchen remodel',
  },
]

const folders = [
  {
    subtitle: '18 марта 2023',
    title: 'DEMETRA стала официальным партнером KASPI',
  },
  {
    subtitle: '25 марта 2023',
    title: 'Кто монополист? Возможно DEMETRA',
  },
  {
    subtitle: '20 апреля 2023',
    title: 'DEMETRA поглотила KASPI BANK',
  },
]
</script>

<template>
  <VCard>
    <VCardItem>
      <VCardTitle>Горячие модули</VCardTitle>
    </VCardItem>

    <VCardText>
      <div class="d-flex justify-space-between flex-wrap flex-md-nowrap flex-column flex-md-row border">
        <div
          class="ma-auto pa-5"
        >
          <VImg
            width="80"
            src="https://telecomdom.com/wp-content/uploads/2020/02/kartinki-na-telefon-5-576x1024.jpg"
          />
        </div>

        <VDivider :vertical="$vuetify.display.mdAndUp" />

        <div class="d-flex flex-column justify-space-between">
          <div class="py-4 px-4">
            <h3>Аналитика товаров</h3>

            <p class="text-sm mt-2">
              Находите наилучшие товары для продажи, в базе более 2-х млн товаров.
            </p>

            <div>
              <span>Цена:</span> <span class="font-weight-bold">50 000 ₸</span>
            </div>
          </div>
          <VCardActions class="justify-space-start">
            <VBtn color="success">
              <VIcon icon="tabler-shopping-cart-plus" />
              <span class="ms-2">Купить</span>
            </VBtn>
            <VBtn>
              <VIcon icon="tabler-help" />
              <span class="ms-2">Подробнее</span>
            </VBtn>
          </VCardActions>
        </div>
      </div>
      <div class="d-flex justify-space-between flex-wrap flex-md-nowrap flex-column flex-md-row border mt-4">
        <div
          class="ma-auto pa-5"
        >
          <VImg
            width="80"
            src="https://img3.akspic.ru/previews/7/4/2/8/6/168247/168247-kosti_3d-igra_v_kosti_3d-azartnaya_igra-pitevaya_igra-kazino-500x.jpg"
          />
        </div>

        <VDivider :vertical="$vuetify.display.mdAndUp" />

        <div class="d-flex flex-column justify-space-between">
          <div class="py-4 px-4">
            <h3>Парсер маржинальности</h3>

            <p class="text-sm mt-2">
              Находите маржинальные товары кликом мыши. Быстро и просто!
            </p>

            <div>
              <span>Цена:</span> <span class="font-weight-bold">20 000 ₸</span>
            </div>
          </div>
          <VCardActions class="justify-space-start">
            <VBtn color="success">
              <VIcon icon="tabler-shopping-cart-plus" />
              <span class="ms-2">Купить</span>
            </VBtn>
            <VBtn>
              <VIcon icon="tabler-help" />
              <span class="ms-2">Подробнее</span>
            </VBtn>
          </VCardActions>
        </div>
      </div>
      <div class="mt-4">
        <RouterLink :to="{ name: 'home' }">
          Смотреть все
        </RouterLink>
      </div>
    </VCardText>
  </VCard>
</template>
