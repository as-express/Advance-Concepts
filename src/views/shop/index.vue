<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import debounce from 'lodash/debounce'
import ShopProductsSearchBar from '@/views/components/shop/SearchBar.vue'
import { getPaginationData } from '@/shared/table/service'
import axios from 'axios'
import { API_URL } from '@/shared/consts'

const route = useRoute()
const router = useRouter()

const cards = ref<any[]>([])
const merchantId = ref<string>('')
const searchQuery = ref<string>('')
const isLoading = ref<boolean>(false)
const currentPage = ref<number>(1)
const totalItems = ref<number>(0)
const itemsPerPage = 12

const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage))

const fetchRows = async (query = '', page = 1) => {
  isLoading.value = true
  const shopId = route.query.shopId as string

  try {
    const { data } = await axios.get(`${API_URL}/general/shop/${shopId}`, {
      params: {
        query: query,
        page: page,
      },
    })
    if (data?.data?.data) {
      cards.value = data.data.data.cards
      merchantId.value = data.data.merchantId
      totalItems.value = data.data.data.total || 0
    } else {
      cards.value = []
      totalItems.value = 0
    }
  } catch (error) {
    cards.value = []
    totalItems.value = 0
  } finally {
    isLoading.value = false
  }
}
onMounted(() => fetchRows('', currentPage.value))

const openProductLink = (shopLink: string) => {
  const cleanShopLink = shopLink.split('/?')[0];
  return `https://kaspi.kz/shop${cleanShopLink}?ksWidget=true&m=${merchantId.value}&merchantID=${merchantId.value}&с`;
};

const debouncedFetch = debounce((val: string) => {
  currentPage.value = 1
  fetchRows(val, currentPage.value)
}, 500)

watch(searchQuery, (val) => {
  debouncedFetch(val)
})

const paginationData = computed(() => {
  return getPaginationData(
    cards.value.length,
    currentPage.value,
    12,
    totalItems.value,
  )
})

watch(currentPage, (newPage) => {
  fetchRows(searchQuery.value, newPage)
  router.push({ query: { ...route.query, page: String(newPage) } })
})
</script>

<template>
  <div class="container">
    <ShopProductsSearchBar
      :table-params="{ search: searchQuery }"
      active-filter=""
      @onInputSearch="(val) => (searchQuery = val)"
      @onClearSearch="() => (searchQuery = '')"
    />

    <div v-if="isLoading" class="preloader">
      <VProgressCircular indeterminate color="primary" />
    </div>

    <div v-else-if="cards.length === 0">
      <div class="no-results">Совпадений не найдено</div>
    </div>

    <div v-else class="cards">
      <a
        v-for="card in cards"
        :key="card.id"
        :href="openProductLink(card.shopLink)"
        target="_blank"
        class="card-link"
      >
        <VCard class="card">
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
          <VBtn class="buy-button" color="light-primary">Купить</VBtn>
        </VCard>
      </a>
    </div>
    <div class="d-flex align-center justify-space-between px-5">
      <span class="text-sm text-disabled">
        {{ paginationData }}
      </span>

      <VPagination
        v-model="currentPage"
        size="small"
        :total-visible="4"
        :length="totalPages"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.container {
  max-width: 600px;
  margin: 0 auto;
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

.preloader {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
}

.no-results {
  padding: 16px;
  text-align: center;
  font-style: italic;
  color: #ccc;
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.card {
  display: flex;
  align-items: center;
  border-radius: 8px;
  padding: 8px;
  gap: 12px;
  position: relative;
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

.buy-button {
  position: absolute;
  bottom: 8px;
  right: 8px;
}

.v-pagination {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}
</style>

<route lang="yaml">
meta:
  layout: blank
  action: read
  subject: Auth
  redirectIfLoggedIn: true
  notRequireAuth: true
</route>
