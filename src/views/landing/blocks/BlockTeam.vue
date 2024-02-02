<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'

import { CDN_URL } from '@/plugins/consts'

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(false)
const team = ref([])

const fetchReviews = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('general/landing/get-team', {})
  if (requestStatus) 
    team.value = data
  isPreloader.value = false
}

fetchReviews();
</script>

<template>
  <section
    id="Team"
    class="mb-12"
  >
    <div class="text-center mt-16 mb-16">
      <div class="text-md-h4 text-h5 font-weight-bold">
        Наша команда
      </div>
      <div class="mt-2 text-secondary font-weight-semibold">
        Будем рады знакомству с Вами 😍
      </div>
    </div>
    <div class="d-flex justify-center w-100">
      <div
        class="d-flex justify-space-between flex-wrap gap-8 w-100"
        style="max-width:1000px;"
      >
        <div
          v-for="(item, index) in team"
          :key="index"
          class="d-flex flex-column align-center"
        >
          <VAvatar size="142">
            <VImg
              cover
              :src="`${CDN_URL}${item.avatar}`"
            />
          </VAvatar>
          <div class="text-h6 mt-4">
            {{ item.name }}
          </div>
          <div class="mt-1">
            {{ item.position }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
