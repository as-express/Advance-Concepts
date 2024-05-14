<script lang="ts" setup>
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import shopNotFoundImage from '@/assets/images/illustrations/sitting-girl-with-laptop-2.png'
import PreloaderCircular from '@/views/components/ui/PreloaderCircular.vue'

interface Emit {
  (e: 'selectedShop', value: { id: number;  selected: boolean; isUseXml?: boolean }): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emit>()

const {
  sendGet,
} = senderRequest()

interface Props {
  shopId: number
  enabledAll?: boolean
  enabledHelp?: boolean
}

const isPreloader = ref(true)
const shops = ref([])
const shopId = ref(props.shopId)

const selectedShop = (id: number, selected = false, isUseXml = false) => {
  shopId.value = id
  const shop = shops.value.find(el => el.id === id)
  emit('selectedShop', { id, selected, isUseXml: shop?.isUseXml || isUseXml })
}

watch(() => shopId.value, id => {
  selectedShop(id, true)
})

const getShops = async () => {
  const { requestStatus, data } = <RequestResult> await sendGet('shop/get-list-for-products', { shopTypeId: 'kaspi' })

  if (requestStatus) {
    if (data.list.length) {
      shops.value = data.list
      if (props.shopId === -1) { selectedShop(data.list[0].id) }
      else {
        const index = data.list.findIndex((shop: any) => shop.id === props.shopId)
        if (index !== -1)
          selectedShop(props.shopId)
        else
          selectedShop(data.list[0].id, true, data.list[0].isUseXml)
      }
    }
  }

  isPreloader.value = false
}

getShops()
</script>

<template>
  <VCol
    v-if="!isPreloader"
    cols="12"
    md="12"
    class="pb-0"
  >
    <div
      v-if="shops.length > 1"
      class="d-flex flex-wrap gap-8"
    >
      <div class="text-secondary">
        <div class="mb-2">
          {{$t("pages.words.shops")}} ({{ shops.length }})
        </div>
        <div>
          <VBtnToggle
            v-model="shopId"
            mandatory
            divided
            color="primary"
            variant="outlined"
          >
            <VBtn
              v-if="props.enabledAll && shops.length > 1"
              size="small"
              style="height:30px"
            >
              {{$t("pages.words.all")}}
            </VBtn>
            <VBtn
              v-for="(shop, key) in shops"
              :key="key"
              size="small"
              :value="shop.id"
              style="height:30px"
            >
              {{ shop.name }}
            </VBtn>
          </VBtnToggle>
        </div>
      </div>
    </div>
    <div
      v-else-if="props.enabledHelp && !shops.length"
      class="justify-center h-100 align-center"
    >
      <div class="text-center mt-8">
        <img
          :src="shopNotFoundImage"
          height="200"
        >
        <div>
          <h2 class="mt-2">
            {{$t("pages.product.no-shop-kaspi")}}
          </h2>
          <h3>
            {{$t("pages.profile.but-it-can-be-easily-solve")}}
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
  </VCol>
  <VCol
    v-else
    cols="12"
    md="12"
  >
    <PreloaderCircular class="pt-6" />
  </VCol>
</template>
