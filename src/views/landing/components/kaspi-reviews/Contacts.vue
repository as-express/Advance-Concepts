<script lang="ts" setup>
import LandingPhone from '@/views/landing/components/LandingPhone.vue'

const contactUs = [
  {
    icon: 'tabler-phone',
    via: '+ 7 701 333 11 22',
    tagLine: 'Лучший способ получить быстрый ответ!',
  },
  {
    icon: 'tabler-mail',
    via: '1@demetra.work',
    tagLine: 'Отвечаем в рабочее время в течении 10 минут',
  },
]

const getPhone = () => {
  const rand = Math.round(Math.random())

  return rand === 1 ? '+7 778 840 7178' : '+7 778 840 7178'
}
</script>

<template>
  <section id="Contacts" class="mb-12 pt-8">
    <div id="Contacts" class="text-center pt-15">
      <div class="text-md-h4 text-h5 font-weight-bold">Остались вопросы?</div>
      <p class="mt-2 font-weight-semibold text-secondary">
        Мы с радостью ответим Вам 🥰
      </p>

      <!-- contacts -->
      <VRow class="mt-4">
        <VCol v-for="contact in contactUs" :key="contact.icon" sm="6" cols="12">
          <VCard flat>
            <VCardText>
              <VAvatar rounded color="primary" variant="tonal" class="me-3">
                <VIcon :icon="contact.icon" />
              </VAvatar>
            </VCardText>
            <VCardText>
              <h6 v-if="contact.icon === 'tabler-mail'" class="text-h6 mb-2">
                <a href="mailto:1@demetra.work">1@demetra.work</a>
              </h6>
              <div v-else class="text-h6 mb-2">
                <LandingPhone :phone="getPhone()"></LandingPhone>
              </div>
              <span>{{ contact.tagLine }}</span>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </div>
  </section>
</template>

<style lang="css">
.v-theme--light .v-expansion-panel-title {
  color: black !important;
}
</style>
