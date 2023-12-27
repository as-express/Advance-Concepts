<script lang="ts" setup>
import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'
import { CDN_URL } from '@/plugins/consts'
import DateFormat from '@/views/components/resolvers/DateFormat.vue'

const {
  sendGet,
} = senderRequest()

const isPreloader = ref(false)
const reviews = ref([])
const managerReviews = ref([])

const fetchReviews = async () => {
  isPreloader.value = true

  const { requestStatus, data } = <RequestResult> await sendGet('general/landing/get-reviews', {})
  if (requestStatus) {
    reviews.value = data.reviews
    managerReviews.value = data.managerReviews
  }

  isPreloader.value = false
}

fetchReviews()
</script>

<template>
  <section
    id="Reviews"
    class="mb-12 pt-16"
  >
    <div class="text-center mb-16">
      <div class="text-md-h4 text-h5 font-weight-bold">
        Отзывы
      </div>
      <div class="mt-2 text-secondary font-weight-semibold">
        Реальные отзывы наших партнеров<br>
        В системе можно оставлять отзывы, которые публикуются здесь
      </div>
    </div>

    <VRow>
      <VCol
        cols="12"
        md="6"
      >
        <div class="font-weight-semibold text-h6 mb-6">
          О системе
        </div>
        <div v-if="!isPreloader">
          <VCard
            v-for="(review, key) in reviews"
            :key="key"
            class="mt-4"
          >
            <div class="pa-3">
              <div class="d-flex">
                <VAvatar size="44">
                  <VImg :src="`${CDN_URL}${review.user.avatar}`" />
                </VAvatar>
                <div class="ml-2">
                  <div class="d-flex align-center">
                    <div class="ml-1 font-weight-semibold text-sm mr-1">
                      {{ review.user.name }}
                    </div>
                    <VRating
                      v-model="review.rating"
                      size="x-small"
                      density="compact"
                    />
                  </div>
                  <div class="text-caption ml-1 mt-1">
                    <DateFormat :date="review.created" />
                  </div>
                  <div class="text-sm ml-1 mt-1 font-weight-semibold">
                    {{ review.comment }}
                  </div>
                </div>
              </div>
            </div>
          </VCard>
        </div>
        <div
          v-else
          class="d-flex align-center justify-center pa-8"
        >
          <VProgressCircular indeterminate />
        </div>
      </VCol>
      <VCol
        cols="12"
        md="6"
      >
        <div class="font-weight-semibold text-h6 mb-6">
          О менеджерах
        </div>
        <div v-if="!isPreloader">
          <VCard
            v-for="(review, key) in managerReviews"
            :key="key"
            class="mt-4"
          >
            <div class="pa-3">
              <div class="d-flex">
                <VAvatar size="44">
                  <VImg :src="`${CDN_URL}${review.user.avatar}`" />
                </VAvatar>
                <div class="ml-2">
                  <div class="d-flex align-center">
                    <div class="ml-1 font-weight-semibold text-sm mr-2">
                      {{ review.user.name }}
                    </div>
                    <VIcon
                      size="18"
                      :class="review.type === 'up' ? 'mt-n1' : ''"
                      :icon="`tabler-thumb-${review.type}-filled`"
                      :color="review.type === 'up' ? 'success' : 'error'"
                    />
                  </div>
                  <div class="text-caption ml-1 mt-1">
                    <DateFormat :date="review.created" />
                  </div>
                  <div class="text-sm ml-1 mt-1 font-weight-semibold">
                    {{ review.comment }}
                  </div>
                  <div class="text-caption ml-1">
                    Менеджер: {{ review.manager.name }}
                  </div>
                </div>
              </div>
            </div>
          </VCard>
        </div>
        <div
          v-else
          class="d-flex align-center justify-center pa-8"
        >
          <VProgressCircular indeterminate />
        </div>
      </VCol>
    </VRow>
  </section>
</template>

<style lang="scss" scoped>
.v-timeline-divider__inner-dot {
  background-color: rgb(var(--v-theme-surface))!important;
}
.v-rating {
  margin-top:-5px;
}
</style>

