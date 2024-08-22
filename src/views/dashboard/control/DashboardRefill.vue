<script setup lang="ts">
import type { RequestResult } from '@/shared/request'
import { CDN_URL } from '@/shared/consts'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'
import senderRequest from '@/shared/request'

import { ref } from 'vue'
const {
  sendGet,
} = senderRequest()

const preloader = ref(false)
const replenishments = ref([])

const fetch = async () => {
  preloader.value = true

  const res = <RequestResult>await sendGet('payment-default/get-list', { page: 1, limit: 2 })
  if (res.requestStatus) {
    const {data} = res.data
    replenishments.value = data;
    console.log(res.data);
  }
  preloader.value = false
}

fetch()
</script>

<template>
  <VCard>
    <VRow no-gutters>
      <VCol cols="12">
        <VCardText>
          <h6 class="text-lg text-no-wrap font-weight-semibold">
            Недавние пополнения баланса
          </h6>
          <div>
            <div
              v-for="(replenishment, index) in replenishments"
              :key="index"
              class="d-flex align-center mt-4"
            >
              <VAvatar size="36" variant="tonal">
                <VImg :src="`${CDN_URL}${replenishment.manager.avatar}`" />
              </VAvatar>
              <div class="ml-3 d-flex justify-space-between w-100 align-center">
                <div class="text-sm">
                  <div class="font-weight-semibold">
                    {{ replenishment.company_name }}
                  </div>
                  <div class="text-secondary">
                    {{ replenishment.manager.name }}
                  </div>
                  <DateFormat :date="replenishment.date" />
                </div>
                <div class="font-weight-semibold">
                  {{ replenishment.sum.toLocaleString() }} ₸
                </div>
              </div>
            </div>
            <VDivider v-if="index < replenishments.length - 1" class="mt-3 mb-3" />
          </div>
        </VCardText>
      </VCol>
    </VRow>
  </VCard>
</template>