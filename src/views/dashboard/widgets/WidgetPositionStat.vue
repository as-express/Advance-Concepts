<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(false)

const shops = ref([])

const fetch = async () => {
  return
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('shop-product-stats/get-shop-position-stats', {})
  if (requestStatus)
    shops.value = data.shops

  isPreloader.value = false
}

fetch()

const showMoreIndex = ref()

const changeShowMoreIndex = (index: number) => {
  if (showMoreIndex.value === index) {
    showMoreIndex.value = null

    return
  }
  showMoreIndex.value = index
}
</script>

<template>
  <VCard
    title="Статистика позиций"
  >
    <VCardText>
      <div v-if="1 === 1">
        Данные актуализируются...
      </div>
      <div v-else-if="!isPreloader">
        <div v-if="shops.length > 0">
          <VTable
            class="text-no-wrap mt-2 table-compact table-border border-b-0"
          >
            <thead>
              <tr>
                <th>Город</th>
                <th>1 место</th>
                <th>2 место</th>
                <th>3 место</th>
                <th>Остальные</th>
                <th>Неизвестно</th>
              </tr>
            </thead>
            <tbody
              v-for="(shop, indexShop) in shops"
              :key="indexShop"
            >
              <tr
                class="tr-shop"
              >
                <td
                  class="text-subtitle-2"
                  colspan="6"
                >
                  {{ shop.name }}
                </td>
              </tr>
              <tr
                v-for="(city, cityIndex) in shop.cities"
                :key="cityIndex"
                :class="cityIndex < 3 || showMoreIndex === indexShop ? '' : 'd-none'"
              >
                <td>
                  {{ city.label }}
                </td>
                <td class="text-success">
                  {{ city.pos1 }}
                </td>
                <td class="text-info">
                  {{ city.pos2 }}
                </td>
                <td class="text-warning">
                  {{ city.pos3 }}
                </td>
                <td class="text-error">
                  {{ city.other }}
                </td>
                <td class="text-secondary">
                  {{ city.pos0 }}
                </td>
              </tr>
              <tr v-if="shop.cities.length > 3">
                <td
                  colspan="10"
                  class="pa-1"
                  style="height:42px"
                >
                  <div class="d-flex justify-center">
                    <div
                      class="text-warning d-flex align-center gap-1 cursor-pointer"
                      @click="changeShowMoreIndex(indexShop)"
                    >
                      <VIcon :icon="showMoreIndex !== indexShop ? `tabler-chevrons-down` : `tabler-chevrons-up`" />
                      {{ showMoreIndex !== indexShop ? 'Раскрыть список городов' : 'Скрыть' }}
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </VTable>
        </div>
        <div
          v-else
          class="justify-center h-100 align-center"
        >
          <div class="text-center">
            <h2 class="mt-2">
              Магазины отсутствуют
            </h2>
            <h3>
              Но это легко исправить 😉
            </h3>
            <VBtn
              prepend-icon="tabler-plus"
              class="mt-6"
              variant="tonal"
              :to="{ name: 'trade-shop-form-kaspi-id', params: { id: 'new' } }"
            >
              Добавить магазин
            </VBtn>
          </div>
        </div>
      </div>
      <div
        v-else
        class="pa-4"
      >
        <PreloaderCircular />
      </div>
    </VCardText>
  </VCard>
</template>
