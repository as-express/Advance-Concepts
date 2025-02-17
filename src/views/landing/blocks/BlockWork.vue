<script lang="ts" setup>
import avatar1 from '@/assets/images/avatars/avatar-1.png'
import avatar2 from '@/assets/images/avatars/avatar-2.png'
import pumaShoes from '@/assets/images/pages/puma-shoes.jpeg'
</script>

<template>
  <section
    id="Work"
    class="lp-work mb-12 pt-16"
  >
    <div class="text-center mb-16">
      <h2 class="text-md-h4 text-h5 font-weight-bold">
        Как начать
      </h2>
      <h3 class="mt-2 text-secondary font-weight-semibold">
        Чтобы начать полноценную работу с DEMETRA, Вам понадобится всего 10 минут.
      </h3>
    </div>
    <div class="d-flex justify-center">
      <div>
        <VTimeline
          side="end"
          align="start"
          truncate-line="both"
          density="compact"
          class="v-timeline-density-compact"
        >
          <VTimelineItem
            size="large"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="small">
                  <VIcon
                    size="30"
                    icon="tabler-user-plus"
                    color="secondary"
                  />
                </VAvatar>
              </div>
            </template>

            <VCard>
              <VCardText>
                <div class="d-flex justify-space-between">
                  <h4 class="text-base font-weight-semibold mb-1 me-3">
                    Регистрируетесь
                  </h4>
                </div>

                <!-- 👉 Content -->
                <h5 class="mt-2 mb-1">
                  <span>На Вашу эл. почту придет логин и пароль для входа</span>
                </h5>
              </VCardText>
            </VCard>
          </VTimelineItem>

          <VTimelineItem
            size="large"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="small">
                  <VIcon
                    size="30"
                    icon="tabler-building-store"
                    color="primary"
                  />
                </VAvatar>
              </div>
            </template>

            <VCard>
              <VCardText>
                <!-- 👉 Header -->
                <div class="d-flex justify-space-between">
                  <h4 class="text-base font-weight-semibold mb-1">
                    Добавляете магазин
                  </h4>
                </div>

                <h5 class="mt-2 mb-0">
                  После добавления все Ваши товары отобразятся в DEMETRA.
                </h5>
              </VCardText>
            </VCard>
          </VTimelineItem>

          <VTimelineItem
            fill-dot
            size="large"
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="small">
                  <VIcon
                    size="30"
                    icon="tabler-edit"
                    color="error"
                  />
                </VAvatar>
              </div>
            </template>

            <VCard>
              <VCardText>
                <div class="d-flex justify-space-between">
                  <h4 class="text-base font-weight-semibold mb-1 me-3">
                    Указываете минимальные цены
                  </h4>
                </div>

                <!-- 👉 Content -->
                <h5 class="mt-2 mb-0">
                  <span>Устанавливаем минимальные цены, ниже которых бот не опустит.</span>
                </h5>
              </VCardText>
            </VCard>
          </VTimelineItem>

          <VTimelineItem
            size="large"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="small">
                  <VIcon
                    size="30"
                    icon="tabler-device-analytics"
                    color="info"
                  />
                </VAvatar>
              </div>
            </template>

            <VCard>
              <VCardText>
                <!-- 👉 Header -->
                <div class="d-flex justify-space-between">
                  <h4 class="mb-1 text-base font-weight-semibold">
                    Бот ставит Ваши товары на 1 место
                  </h4>
                </div>
                <h5 class="mt-2 mb-0">
                  Бот анализирует конкурентов и опускает или поднимает цены.
                </h5>
              </VCardText>
            </VCard>
          </VTimelineItem>

          <VTimelineItem
            size="large"
            fill-dot
          >
            <template #icon>
              <div class="v-timeline-avatar-wrapper rounded-circle">
                <VAvatar size="small">
                  <VIcon
                    size="30"
                    icon="tabler-cash"
                    color="success"
                  />
                </VAvatar>
              </div>
            </template>

            <VCard>
              <VCardText>
                <div class="d-flex justify-space-between">
                  <h4 class="mb-1 text-base font-weight-semibold">
                    Растут продажи - растёт доход!
                  </h4>
                </div>
                <h5 class="mt-2 mb-0">
                  А самое главное, появляется много свободного времени 🤩
                </h5>
              </VCardText>
            </VCard>
          </VTimelineItem>
        </VTimeline>
      </div>
    </div>
    <div class="text-center mt-4">
      <VBtn
        class="mt-6 pulse-btn-info"
        color="info"
        size="large"
        :to="{ name: 'register' }"
      >
        Начать бесплатно
      </VBtn>
    </div>
  </section>
</template>

<style lang="scss">
.lp-work .v-timeline-divider__inner-dot {
  background-color: rgb(var(--v-theme-surface))!important;
}
.lp-work .v-timeline-item__body {
  padding-inline-start: 12px!important;
}

.lp-work .v-avatar svg {
  height:20px!important;
  width:20px!important;
}
</style>

