<script lang="ts" setup>
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'
import SubmitBtn from '@/views/components/ui/buttons/SubmitBtn.vue'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

interface Props {
  id: number | undefined
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const tableParams = {
    search: "",
    filter: {},
    pagination: {
        perPage: 1,
        currentPage: 1
    },
    sort: {
        sortBy: "id",
        isSortDesc: true
    },
    shopId: props.id
}
const { sendGet, sendPost } = senderRequest()

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const product = ref(null)
const isPreloader = ref(false)
const isDialogVisible = true
const searchText = ref('') 

watch(searchText, (val) => {
  tableParams.search = val
  if (val) searchProducts()
})


const formData = ref({
  id: null,
  isOnSale: true,
  sku: '',
})

const IS_ONSALE_TYPE = [
  {
    label: 'На продаже',
    value: true,
  },
  {
    label: 'В архиве',
    value: false,
  },
]

const close = () => emit('close')

const form = async () => {
  if(!product.value) return
  isPreloader.value = true
  const {requestStatus, data} = <RequestResult> await sendPost('shop/product/one-product-sync', {
    shopId: props.id,
    sku: product.value.sku,
    isOnSale: product.value.isOnSale
  })

  if (requestStatus) {
    tableParams.search = ''
    product.value = null
    searchText.value = ''
  } 
  isPreloader.value = false
}

const onSubmit = () => {
  if(product.value && product.value.sku){
    form()
  }
}


const searchProducts = async () => {
  isPreloader.value = true


  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/product/get-list', { ...tableParams })
  )

  if (requestStatus) {
    product.value = data.list[0]
  }

  isPreloader.value = false
}

const handleClearSearch = () => {
  searchText.value = ''
  tableParams.search = ''
  product.value = null
}

</script>

<template>
  <div>
    <VDialog
      v-model="isDialogVisible"
      scrollable
      persistent
      max-width="600"
    >
      <DialogCloseBtn @click="close" />

      <VCard>
        <VCardItem class="pb-5">
          <VCardTitle class="text-wrap">Точечно синхронизировать товар</VCardTitle>
        </VCardItem>
        <VDivider />
        <VCardText
          style="max-height: 350px;"
        >
          <VRow>
            <VCol
              cols="12"
              md="12"
            >
              <VTextField
                v-model="searchText"
                prepend-inner-icon="tabler-search"
                placeholder="Поиск по названию, артикулу, категории, бренду"
                clearable
                @click:clear="handleClearSearch"
              />
            </VCol>
          </VRow>
        </VCardText>
        <VDivider />
        <VCard
          v-if="product"
          class="my-3 mx-4 rounded border border-slate-300 py-3 px-4"
        >
          <div class="flex items-start gap-3">
            <VImg
              :src="product.thumbnailUrl"
              alt="Product Thumbnail"
              width="60"
              height="60"
              class="rounded-sm border"
              cover
            />
            <div class="flex flex-col text-sm w-full">
              <div class="text-xs text-gray-500 text-wrap">Артикул: <b>{{ product.sku }}</b></div>
              <div class="truncate text-wrap">Название: <b>{{ product.productName }}</b></div>
              <div class="text-wrap">Бренд: <b>{{ product.brandName }}</b></div>

              <div>
                <div class="text-wrap">Product ID: <b>{{ product.productId }}</b></div>
              </div>

              <div
                :class="product.isOnSale ? 'text-green-600' : 'text-red-500'"
                class="font-medium mt-1"
              >
                {{ product.isOnSale ? "в продаже" : "в архиве" }}
              </div>
             
            </div>
          </div>
          <VRow>
                <VCol
                  cols="12"
                  md="6"
                  class="mt-2"
                >
                  <SubmitBtn @click="onSubmit" :preloader="isPreloader" btn-text="Синхронизировать" />
                </VCol>
              </VRow>
        </VCard>
        <div
          v-else
          class="my-3 mx-4 min-h-[150px] border border-dashed border-gray-300 rounded"
        >
        <div v-if="isPreloader" class="text-center pa-10">
          <VProgressCircular indeterminate color="primary" />
        </div>
        </div>
        <VDivider />

        <VCardText
          class="d-flex justify-end"
        >
          <VBtn
            color="secondary"
            variant="tonal"
            @click="close"
          >
            Закрыть
          </VBtn>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>
