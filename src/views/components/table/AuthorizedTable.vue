<script setup lang="ts">
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import formatUtils from '@/shared/format.utils'
import SortField from '@/views/components/table/SortField.vue'
import senderRequest, { RequestResult } from '@/shared/request'
import { getUserData } from '@/app/router/utils'
import AddProduct from '@/views/components/trade/product/form/AddProduct.vue'
const { formatNumber } = formatUtils()
const { sendPost, sendDelete } = senderRequest()

interface Props {
  rows: any[]
  tableParams: object,
  favoriteProductsList: any[]
}
const props = defineProps<Props>()
const emit = defineEmits(['sorted', 'fetch-favorites'])
const userData = reactive(getUserData())
const selectedProduct = ref({})
const isAddProductOpenDialog = ref(false)

const sorted = (field: string, desc: boolean) => {
  props.tableParams.sort.sortBy = field
  props.tableParams.sort.isSortDesc = desc
  emit('sorted', { sortBy: field, isSortDesc: desc })
}

const addFavorite = async (productId: string) => {
  const payload = { partnerId: userData.partnerId, productId: productId }
  props.favoriteProductsList.push({ id: productId })

  const { requestStatus } = <RequestResult>(
    await sendPost('/product-analytics/favorite-product/add', payload)
  )

  if (requestStatus) {
    emit('fetch-favorites')
  } else {
    props.favoriteProductsList = props.favoriteProductsList.filter(
      (favorite) => favorite.id !== productId,
    )
  }
}

const deleteFavorite = async (productId: string) => {
  const payload = { partnerId: userData.partnerId, productId: productId }

  const originalFavorites = [...props.favoriteProductsList]
  const index = props.favoriteProductsList.findIndex(
    (favorite) => favorite.id === productId,
  )

  if (index !== -1) {
    props.favoriteProductsList.splice(index, 1)
  }

  const { requestStatus } = <RequestResult>(
    await sendDelete('/product-analytics/favorite-product/delete', payload)
  )

  if (requestStatus) {
    emit('fetch-favorites')
  } else {
    props.favoriteProductsList = originalFavorites
  }
}

const isFavorite = (productId: string): boolean => {
  return props.favoriteProductsList.some(
    (favorite) => favorite.id === productId,
  )
}

const chooseProduct = (product) => {
  selectedProduct.value = product
  isAddProductOpenDialog.value = true
  console.log(product)
  console.log('selectedProduct', selectedProduct)
}
</script>

<template>
  <VTable>
    <thead class="text-no-wrap">
      <tr>
        <th scope="col">Товар</th>
        <th scope="col">Категория</th>
        <th scope="col">Бренд</th>
        <th scope="col">
          <SortField
            label="Цена"
            field="price"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Продавцы"
            field="sellerCount"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Продажи за 14 д."
            field="orderCount"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Оборот за 14 д."
            field="turnover"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Отзывы"
            field="reviewCount"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">
          <SortField
            label="Рейтинг"
            field="rating"
            :sort-by="tableParams.sort.sortBy"
            :desc="tableParams.sort.isSortDesc"
            @sorted="sorted"
          />
        </th>
        <th scope="col">Подвязать карточку</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.id">
        <td style="max-width: 280px">
          <div class="d-flex align-center">
            <div class="mr-3">
              <VIcon
                :color="isFavorite(row.id) ? '#FDD835' : 'primary'"
                @click="
                  isFavorite(row.id)
                    ? deleteFavorite(row.id)
                    : addFavorite(row.id)
                "
                class="clickable"
                size="x-large"
              >
                {{ isFavorite(row.id) ? 'mdi-star' : 'mdi-star-outline' }}
              </VIcon>
            </div>
            <div class="mr-3">
              <VAvatar rounded="sm" size="54">
                <VImg :src="row.thumbnailUrl" />
              </VAvatar>
            </div>
            <div>
              <div>
                <a
                  :href="`https://kaspi.kz/shop/p/p-${row.id}`"
                  target="_blank"
                  class="text-link font-weight-semibold"
                >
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
          <div v-else class="text-secondary">Неизвестен</div>
        </td>
        <td class="text-no-wrap">
          <span v-if="row.sellerCount > 0"
            >{{ formatNumber(row.price) }} ₸</span
          >
          <span v-else class="text-error">Нет продавцов</span>
        </td>
        <td class="text-sm">
          {{ row.sellerCount }}
        </td>
        <td>
          {{ row.orderCount }}
        </td>
        <td>{{ formatNumber(row.price * row.orderCount) }} ₸</td>
        <td>
          {{ row.reviewCount }}
        </td>
        <td>
          <div class="d-flex align-center flex-column">
            <span>{{ row.rating }}</span>
          </div>
        </td>
        <td>
          <div class="d-flex justify-center aligh-center">
            <VBtn
              variant="tonal"
              color="default"
              icon="tabler-plus"
              size="32"
              class="rounded"
              @click="chooseProduct(row)"
            />
          </div>
        </td>
      </tr>
      <AddProduct
        :id="selectedProduct.id"
        :name="selectedProduct.name"
        :productId="selectedProduct.id"
        :thumbnai-url="selectedProduct.thumbnailUrl"
        :isOpenDialog="isAddProductOpenDialog"
      />
    </tbody>
  </VTable>
</template>
