<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import senderRequest, { RequestResult } from '@/shared/request'

const { sendGet } = senderRequest()
const route = useRoute()

const cards = ref<any[]>([])
const merchantId = ref<string>('')

const fetchRows = async () => {
  const shopId = route.params.id
  const { requestStatus, data } = <RequestResult>(
    await sendGet(`general/shop/${shopId}`, { q: '' })
  )
  if (requestStatus && data?.data?.data) {
    cards.value = data.data.data.cards
    merchantId.value = data.data.merchantId
  }
}

onMounted(fetchRows)

const openProduct = (shopLink: string) => {
  const link = `https://kaspi.kz/shop${shopLink}?ksWidget=true&m=${merchantId.value}&merchantID=${merchantId.value}`
  window.open(link, '_blank')
}
</script>

<template>
  <div class="container">
    <input class="search-input" placeholder="Поиск в Магазине" />
    <div class="cards">
      <div v-for="card in cards" :key="card.id" class="card">
        <img :src="card.previewImages[0]?.small" class="card-img" />
        <div class="card-info">
          <div class="title">{{ card.title }}</div>
          <div class="rating">
            ⭐ {{ card.rating }} ({{ card.reviewsQuantity }} отзывов)
          </div>
          <div class="price">{{ card.priceFormatted }}</div>
          <div class="installment" v-if="card.monthlyInstallment">
            {{ card.monthlyInstallment.formattedPerMonth }} ×12
          </div>
        </div>
        <button class="buy-btn" @click="openProduct(card.shopLink)">
          Купить
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.container {
  max-width: 600px;
  margin: 0 auto;
  background: #181818;
  padding: 16px;
  color: #fff;
  border-radius: 8px;
}

.search-input {
  width: 100%;
  padding: 10px;
  margin-bottom: 16px;
  border-radius: 8px;
  border: none;
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card {
  display: flex;
  align-items: center;
  background: #222;
  border-radius: 8px;
  padding: 8px;
  gap: 12px;
}

.card-img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.card-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title {
  font-weight: 600;
}

.rating {
  font-size: 13px;
  color: #ffca28;
}

.price {
  font-size: 16px;
  font-weight: 600;
}

.installment {
  font-size: 13px;
  color: #aaa;
}

.buy-btn {
  background: transparent;
  color: #fff;
  border: 1px solid #fff;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
}
</style>

<route lang="yaml">
meta:
  notRequirePermission: true
</route>
