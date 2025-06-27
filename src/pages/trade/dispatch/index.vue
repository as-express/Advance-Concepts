<script setup lang="ts">
import senderRequest, { RequestResult } from '@/shared/request'
import ShopDispatchCard from '@/views/components/dispatch/shop-dispatch-card.vue'
import KaspiDispatchList from '@/views/components/dispatch/list-dispatch.vue'
import { MessageStatus } from '@/shared/kaspi-reviews/interfaces'
import KaspiLogo from '@/assets/images/logos/kaspi_logo.png'
import sliderBar1 from '@/assets/images/illustrations/sitting-girl-with-laptop.png'

const { sendGet } = senderRequest()

const shopList = ref([])
const selectedShop = ref()
const isPreloader = ref(true)

const getShops = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('shop/get-list-shops-kaspi-reviews', {})
  )

  if (requestStatus) {
    shopList.value = data.list
    if (shopList && shopList.value.length) {
      selectedShop.value = shopList.value[0]
    }
  }

  isPreloader.value = false
}

watch(shopList, async (shopList) => {
  if (shopList && shopList.length && !selectedShop.value) {
    selectedShop.value = shopList[0]
  }
})

getShops()
</script>

<template>
  <section>
    <VRow>
      <VCol>
        <VCard>
          <VCardTitle class="d-flex align-center gap-2">
            <VAvatar size="32">
              <VImg :src="KaspiLogo" alt="Kaspi" />
            </VAvatar>
            <span class="text-wrap">
              Рассылка по заказам KASPI - выбирайте нужные заказы и мгновенно отправляйте клиентам сообщения
            </span>
          </VCardTitle>
        </VCard>
      </VCol>
    </VRow>
    <div v-if="isPreloader" class="text-center pa-10">
      <VProgressCircular indeterminate color="primary" />
    </div>
    <VRow v-else>
      <VCol v-if="selectedShop">
        <div class="layout-main">
          <div class="layout-main__left">
            <VCard class="d-flex align-center">
              <VSelect
                v-model="selectedShop"
                class="font-weight-medium"
                :items="shopList"
                item-title="name"
                :item-value="(item) => item"
                placeholder="Выберите магазина"
                variant="text"
              />
            </VCard>

            <ShopDispatchCard
              :shop="selectedShop"
              class="mt-6"
              @update="getShops"
            />
          </div>
          <div class="layout-main__right pl-6">
            <KaspiDispatchList
              :shopId="selectedShop.id"
              :messageStatus="MessageStatus.SENT"
            />
          </div>
        </div>
      </VCol>
      <VCol v-else class="d-flex justify-center">
        <div>
          <div class="text-center mt-8">
            <img
              :src="sliderBar1"
              height="200"
            >
            <h2 class="mt-2">
              Магазины KASPI отсутствуют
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
      </VCol>
    </VRow>
  </section>
</template>

<route lang="yaml">
meta:
  action: KaspiReviews
  subject: Reviews
</route>

<style scoped lang="scss">
.layout-main {
  display: flex;
  width: 100%;
  max-block-size: 100%;
}

.layout-main__left {
  width: 350px;
}

.layout-main__right {
  width: calc(100% - 350px);
}

.layout-main__header {
  min-block-size: 64px;
}

.scroll {
  overflow: auto;
}

.wr {
  flex: auto;
  white-space: normal !important;
}

@media (max-width: 800px) {
  .layout-main {
    flex-direction: column;
    gap: 20px;
  }

  .layout-main__left {
    width: 100%;
  }

  .layout-main__right {
    width: 100%;
    padding: 0 !important;
  }
}
</style>

<route lang="yaml">
meta:
  action: KaspiReviews
  subject: Reviews
</route>
