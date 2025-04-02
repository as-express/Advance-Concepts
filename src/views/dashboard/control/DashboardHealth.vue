<script lang="ts" setup>
import { ref } from 'vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const { sendGet } = senderRequest()

const isPreloader = ref(false)
const selectedService = ref<'kaspi' | 'halyk' | 'reviews'>('kaspi')

const kaspiHeaders = [
    {
      align: 'start',
      key: 'time',
      sortable: false,
      title: 'Время',
    },
    {
      align: 'start',
      key: 'AUTH_KASPI_SHOP',
      sortable: false,
      title: 'Авторизация',
    },
    {
      align: 'start',
      key: 'PARTNER_BALANCE',
      sortable: false,
      title: 'Баланс партнёра',
    },
    {
      align: 'start',
      key: 'UPDATE_OFFER_TURBO_SHOP',
      sortable: false,
      title: 'Turbo',
    },
    {
      align: 'start',
      key: 'UPDATE_OFFER_TURBO_PLUS_SHOP',
      sortable: false,
      title: 'Turbo+',
    },
    {
      align: 'start',
      key: 'UPDATE_OFFER_CUSTOM_SHOP',
      sortable: false,
      title: 'Кастом обход',
    },
    {
      align: 'start',
      key: 'SYNC_SHOP_PRODUCT',
      sortable: false,
      title: 'Синхронизация товаров',
    },
    {
      align: 'start',
      key: 'SCHEDULER_SYNC_SHOP_PRODUCT',
      sortable: false,
      title: 'Планировщик синхронизации',
    },
    {
      align: 'start',
      key: 'BUILING_XML_15_FILE',
      sortable: false,
      title: 'Генерация XML 15',
    }
    ,
    {
      align: 'start',
      key: 'SENDING_XML_15_FILE',
      sortable: false,
      title: 'Отправка XML 15',
    },
]

const reviewsHeaders = [
    {
      align: 'start',
      sortable: false,
      title: 'Магазины',
    },
    {
      align: 'start',
      sortable: false,
      title: 'Отправленные сообщения',
    },
    {
      align: 'start',
      sortable: false,
      title: 'Заказы',
    },
    {
      align: 'start',
      sortable: false,
      title: 'Сгенерированные сообщения',
    },
]

const halykHeaders = [
    {
      align: 'start',
      sortable: false,
      title: 'Авторизация',
    },
    {
      align: 'start',
      sortable: false,
      title: 'Обход',
    },
    {
      align: 'start',
      sortable: false,
      title: 'Баланс партнёра',
    },
    {
      align: 'start',
      sortable: false,
      title: 'Синхронизация',
    },
    {
      align: 'start',
      sortable: false,
      title: 'XML 15',
    },
]

const kaspiState = ref(
    [
        {
            time: '2025-04-02 12:00:00',
            AUTH_KASPI_SHOP: 159,
            PARTNER_BALANCE: 6,
            UPDATE_OFFER_TURBO_SHOP: 24,
            UPDATE_OFFER_TURBO_PLUS_SHOP: 4,
            UPDATE_OFFER_CUSTOM_SHOP: 1,
            SYNC_SHOP_PRODUCT: 0,
            SCHEDULER_SYNC_SHOP_PRODUCT: 0,
            BUILING_XML_15_FILE: 0,
            SENDING_XML_15_FILE: 0,
        },
        {
            time: '2025-04-02 12:00:00',
            AUTH_KASPI_SHOP: 159,
            PARTNER_BALANCE: 6,
            UPDATE_OFFER_TURBO_SHOP: 24,
            UPDATE_OFFER_TURBO_PLUS_SHOP: 4,
            UPDATE_OFFER_CUSTOM_SHOP: 1,
            SYNC_SHOP_PRODUCT: 0,
            SCHEDULER_SYNC_SHOP_PRODUCT: 0,
            BUILING_XML_15_FILE: 0,
            SENDING_XML_15_FILE: 0,
        },
    ]    
)

const halykState = ref(
    [
        {
            time: '2025-04-02 12:00:00',
            AUTH_KASPI_SHOP: 159,
            PARTNER_BALANCE: 6,
            UPDATE_OFFER_TURBO_SHOP: 24,
            UPDATE_OFFER_TURBO_PLUS_SHOP: 4,
            UPDATE_OFFER_CUSTOM_SHOP: 1,
            SYNC_SHOP_PRODUCT: 0,
            SCHEDULER_SYNC_SHOP_PRODUCT: 0,
            BUILING_XML_15_FILE: 0,
            SENDING_XML_15_FILE: 0,
        },
        {
            time: '',
            AUTH_KASPI_SHOP: 159,
            PARTNER_BALANCE: 6,
            UPDATE_OFFER_TURBO_SHOP: 24,
            UPDATE_OFFER_TURBO_PLUS_SHOP: 4,
            UPDATE_OFFER_CUSTOM_SHOP: 1,
            SYNC_SHOP_PRODUCT: 0,
            SCHEDULER_SYNC_SHOP_PRODUCT: 0,
            BUILING_XML_15_FILE: 0,
            SENDING_XML_15_FILE: 0,
        },
    ]    
)

const reviewsState = ref(
    [
        {
            time: '',
            AUTH_KASPI_SHOP: 159,
            PARTNER_BALANCE: 6,
            UPDATE_OFFER_TURBO_SHOP: 24,
            UPDATE_OFFER_TURBO_PLUS_SHOP: 4,
            UPDATE_OFFER_CUSTOM_SHOP: 1,
            SYNC_SHOP_PRODUCT: 0,
            SCHEDULER_SYNC_SHOP_PRODUCT: 0,
            BUILING_XML_15_FILE: 0,
            SENDING_XML_15_FILE: 0,
        },
        {
            time: '2025-04-02 12:00:00',
            AUTH_KASPI_SHOP: 159,
            PARTNER_BALANCE: 6,
            UPDATE_OFFER_TURBO_SHOP: 24,
            UPDATE_OFFER_TURBO_PLUS_SHOP: 4,
            UPDATE_OFFER_CUSTOM_SHOP: 1,
            SYNC_SHOP_PRODUCT: 0,
            SCHEDULER_SYNC_SHOP_PRODUCT: 0,
            BUILING_XML_15_FILE: 0,
            SENDING_XML_15_FILE: 0,
        },
    ]    
)


const formatTime = (value: any): string => {
  const numberValue = Number(value);

  if (isNaN(numberValue) || value === '' || value === undefined) {
    return '?';
  }

  return (numberValue / 60).toFixed(1);
};

const fetch = async () => {
//   isPreloader.value = true

//   const { requestStatus, data } = <RequestResult>(
//     await sendGet(`control/stats/get-detour`, { type: selectedTariff.value })
//   )

//   if (requestStatus) state.value = data

//   isPreloader.value = false
}

watch(selectedService, () => {
  fetch()
})

fetch()
</script>

<template>
  <VCard>
    <h6
      class="text-lg text-no-wrap font-weight-semibold d-flex align-center gap-3 justify-center mt-4"
    >
      <VIcon icon="tabler-heart-filled" color="success" />
      Здоровье системы
    </h6>
    <VTabs v-model="selectedService" background-color="primary" grow>
      <VTab value="kaspi">Kaspi</VTab>
      <VTab value="halyk">Halyk</VTab>
      <VTab value="reviews">Отзывник</VTab>
    </VTabs>

    <VRow no-gutters>
      <VCol cols="12" md="12">
        <VCardText>
          <div v-if="!isPreloader && selectedService === 'kaspi'">
            <VTable>
                <thead>
                  <tr>
                    <th v-for="header in kaspiHeaders" :key="header.key">
                      {{ header.title }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in kaspiState" :key="index">
                    <td v-for="header in kaspiHeaders" :key="header.key">
                      {{ item[header.key] }}
                    </td>
                  </tr>
                </tbody>
            </VTable>
          </div>
          <div v-else-if="!isPreloader && selectedService === 'halyk'">
            <VTable>
                <thead>
                  <tr>
                    <th v-for="header in kaspiHeaders" :key="header.key">
                      {{ header.title }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in halykState" :key="index">
                    <td v-for="header in kaspiHeaders" :key="header.key">
                      {{ item[header.key] }}
                    </td>
                  </tr>
                </tbody>
            </VTable>
          </div>
          <div v-else-if="!isPreloader && selectedService === 'reviews'">
            <VTable>
                <thead>
                  <tr>
                    <th v-for="header in kaspiHeaders" :key="header.key">
                      {{ header.title }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in reviewsState" :key="index">
                    <td v-for="header in kaspiHeaders" :key="header.key">
                      {{ item[header.key] }}
                    </td>
                  </tr>
                </tbody>
            </VTable>
          </div>
          <div v-else-if="isPreloader" class="pa-6">
            <PreloaderCircular />
          </div>
          <div v-else class="mt-4 text-secondary">Данных ещё нет, ожидайте</div>
        </VCardText>
      </VCol>
    </VRow>
  </VCard>
</template>

<style lang="scss" scoped>
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--v-theme-background));
}
.v-timeline--vertical.v-timeline {
  grid-row-gap: 14px;
}
</style>
