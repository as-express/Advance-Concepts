<script lang="ts" setup>
import debounce from 'lodash.debounce'
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'
import DialogCloseBtn from '@core/components/DialogCloseBtn.vue'

const props = defineProps<Props>()

const emit = defineEmits<Emit>()

const {
  sendGet,
  sendPost,
} = senderRequest()

const isPreloader = ref(false)
const isDialogVisible = ref(true)

interface Props {
  leftoverId: number
  product: {
    id: number
    name: string
  }
}

interface Emit {
  (e: 'close'): void
  (e: 'update'): void
}

const close = () => {
  emit('close')
}

const searchQuery = ref(props.product.name)
const rows = ref([])

const search = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('product/get-search-list', { search: searchQuery.value })
  if (requestStatus) {
    const { list } = data

    rows.value = list
  }
  else {
    rows.value = []
  }
  isPreloader.value = false
}

const onSearch = debounce(e => {
  search()
}, 500)

search()

const detected = async (productId: string) => {
  const { requestStatus, data } = <RequestResult> await sendPost('leftover-product/detected', { leftoverId: props.leftoverId, id: props.product.id, productId })
  if (requestStatus) {
    close()
    emit('update')
  }
}
</script>

<template>
  <VDialog
    v-model="isDialogVisible"
    scrollable
    persistent
    max-width="800"
  >
    <DialogCloseBtn @click="close" />

    <VCard>
      <VCardItem>
        <VCardTitle class="mb-4">
          Распознавание товара
        </VCardTitle>
        <div class="d-flex flex-column mb-4">
          <span class="text-secondary text-sm">Выберите соответствующий товар для:</span>
          <span class="font-weight-semibold mt-1">{{ props.product.name }}</span>
        </div>
        <VTextField
          v-model="searchQuery"
          class="pb-6"
          prepend-inner-icon="tabler-search"
          @input="onSearch"
        />
      </VCardItem>

      <VDivider />
      <div
        v-if="isPreloader"
        class="d-flex position-absolute w-100 h-100 justify-center"
        style="z-index:1;"
      >
        <div
          class="position-absolute w-100 h-100 bg-var-theme-background"
          style="opacity:0.7"
        />
        <PreloaderCircular />
      </div>
      <VCardText class="pb-8">
        <VRow
          v-if="rows.length > 0"
          class="match-height"
        >
          <VCol
            v-for="(product, index) in rows"
            :key="index"
            cols="12"
            md="4"
          >
            <VCard class="border d-flex flex-column text-sm align-center text-center px-3 py-4 gap-2 justify-space-between">
              <VAvatar
                size="90"
                rounded="0"
              >
                <VImg
                  v-if="product.thumbnailUrl"
                  :src="product.thumbnailUrl"
                />
              </VAvatar>
              <span class="text-secondary">{{ product.id }}</span>
              <a
                :href="`https://kaspi.kz/shop/p/p-${product.id}`"
                target="_blank"
                class="text-link"
              >{{ product.name }}</a>
              <VSpacer />
              <VBtn
                size="small"
                color="success"
                variant="outlined"
                @click="detected(product.id)"
              >
                Выбрать
              </VBtn>
            </VCard>
          </VCol>
        </VRow>
        <PreloaderCircular v-else-if="isPreloader" />
        <div
          v-else
          class="text-center mt-4 text-disabled"
        >
          Не найдены соответствующие товары
        </div>
      </VCardText>

      <VDivider />
    </VCard>
  </VDialog>
</template>
