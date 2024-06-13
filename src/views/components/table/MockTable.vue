<script setup lang="ts">
import DateFormat from '@/views/components/resolvers/DateFormat.vue';
import senderRequest from '@/shared/request'
import formatUtils from '@/shared/format.utils'
import BuyAnalyticsModal from '@/views/account/partner/BuyAnalyticsModal.vue'
import { RequestResult } from '@/shared/request';
const { formatNumber } = formatUtils();
const { sendGet } = senderRequest()
defineProps({
  rows: Array,
});

const emit = defineEmits(['change', 'fetchRows']);
const isBuyAnalyticsDialogOpen = ref(false);
const totalPrice = ref(null);

const handleClick = () => {
  isBuyAnalyticsDialogOpen.value = true;
  emit('change');
};

const getPrice = async () => {
  const { requestStatus, data } = await sendGet('product-analytics/get-price', {});
  if (requestStatus) {
    totalPrice.value = data;
  }
};

const fetchRows = async () => {
  emit('fetchRows');
};

onMounted(() => {
  getPrice();
});
</script>

<template>
  <div class="position-relative">
    <div v-if="rows.length > 0">
      <VTable>
        <thead class="text-no-wrap">
          <tr>
            <th scope="col">Товар</th>
            <th scope="col">Категория</th>
            <th scope="col">Бренд</th>
            <th scope="col">Цена</th>
            <th scope="col">Продавцы</th>
            <th scope="col">Продажи за 14 д.</th>
            <th scope="col">Оборот за 14 д.</th>
            <th scope="col">Отзывы</th>
            <th scope="col">Рейтинг</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(row, index) in rows" :key="row.id">
            <tr>
              <td style="max-width:280px">
                <div class="d-flex align-center">
                  <div class="mr-3">
                    <VAvatar rounded="sm" size="54">
                      <VImg :src="row.thumbnailUrl" />
                    </VAvatar>
                  </div>
                  <div>
                    <div>
                      <a :href="`https://kaspi.kz/shop/p/p-${row.id}`" target="_blank" class="text-link font-weight-semibold">
                        {{ row.name }}
                      </a>
                      <div class="text-caption mt-1 text-secondary">
                        <div>
                          {{ row.id }}
                        </div>
                        <DateFormat :date="row.updated" />
                      </div>
                    </div>
                  </div>
                </div>
              </td>
              <td>
                <div class="text-standart-theme">
                  {{ row.categoryName }}
                </div>
                <div class="mt-1 text-caption">
                  {{ row.categoryRootName }}
                </div>
                <div class="text-caption">
                  Комиссия: {{ row.commission }}% / {{ row.commissionPromo }}%
                </div>
              </td>
              <td>
                <div v-if="row.brandName" class="text-no-wrap">
                  {{ row.brandName }}
                </div>
                <div v-else class="text-secondary">
                  Неизвестен
                </div>
              </td>
              <td class="blurred-cell">
                <span v-if="row.sellerCount > 0">{{ formatNumber(row.price) }} ₸</span>
                <span v-else class="text-error">Нет продавцов</span>
              </td>
              <td class="blurred-cell">
                {{ row.sellerCount }}
              </td>
              <td class="blurred-cell">
                {{ row.orderCount }}
              </td>
              <td class="blurred-cell">
                {{ formatNumber(row.price * row.orderCount) }} ₸
              </td>
              <td class="blurred-cell">
                {{ row.reviewCount }}
              </td>
              <td class="blurred-cell">
                <div class="d-flex align-center flex-column">
                  <span>{{ row.rating }}</span>
                </div>
              </td>
            </tr>
            <tr v-if="index === 0">
              <td colspan="9" class="overlay-container">
                <div class="overlay">
                  <div class="text-center">
                    <h3 v-if="totalPrice !== 0" class="text-uppercase">Желаете ли купить сервис аналитики?</h3>
                    <h3 v-if="totalPrice === 0" class="text-uppercase">Активировать тестовый период Аналитики</h3>
                  </div>
                  <div class="d-flex justify-center mt-3">
                    <VBtn v-if="totalPrice !== 0" color="success" @click="handleClick">
                      Купить
                    </VBtn>
                    <VBtn v-if="totalPrice === 0" color="success" @click="handleClick">
                      Активировать
                    </VBtn>
                  </div>
                  <BuyAnalyticsModal
                    v-if="isBuyAnalyticsDialogOpen"
                    v-model:id="id"
                    :totalPrice="totalPrice"
                    @close="isBuyAnalyticsDialogOpen = false"
                    @update-rows="fetchRows"
                  />
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </VTable>
    </div>
  </div>
</template>

<style scoped>
.blurred-cell {
  filter: blur(5px);
}

.overlay-container {
  position: relative;
  height: 100%;
}

.overlay {
  padding: 20px;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.overlay h3 {
  margin: 0;
}
</style>