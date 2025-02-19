<script lang="ts" setup>
import LandingPhone from "@/views/landing/components/LandingPhone.vue";

const items = [
  {
    question: 'Есть ли тестовый период?',
    answer: 'Да, мы предоставляем тестовый период на 3 дня абсолютно бесплатно.',
  },
  {
    question: 'Мой магазин не заблокируют?',
    answer: 'За 3 года работы ни одной блокировки. Бот имитирует действия человека, цель которого увеличение продаж вашего магазина.',
  },
  {
    question: 'Мои данные никто не узнает?',
    answer: 'Ваши данные под надежной трехуровневой защитой. Все пароли шифруются и не разглашаются. Никто из сотрудников DEMETRA не имеет доступ к паролям.',
  },
  {
    question: 'Как быстро бот обновляет цены?',
    answer: 'Bot обходит все Ваши товары раз в 1-10 минут и моментально отправляет запрос на KASPI с новой ценой.',
  },
  {
    question: 'Если мои конкуренты тоже используют Вашу систему?',
    answer: 'Наша система позволяет сделать гибкие настройки и обойти любого конкурента.',
  },
  {
    question: 'Если в течение тестового периода мне не понравится, должен ли я платить?',
    answer: 'Это исключено! Но все же тестовый период в Деметре абсолютно бесплатный.',
  },
  {
    question: 'Предоставляете закрывающие документы?',
    answer: 'Принимаем любой способ оплаты. Предоставим все необходимые документы.',
  },
]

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
  {
    icon: 'social-media',
    iconTiktok: 'tabler-brand-tiktok',
    iconYoutube: 'tabler-brand-youtube',
    iconInstagram: 'tabler-brand-instagram',
    via: 'Тестовый период 3 дня',
    tagLine: 'Будьте в курсе всех новостей и акций',
  }
]

const getPhone = () => {
  const rand = Math.round(Math.random())

  return rand === 1 ? '+7 778 840 7178' : '+7 778 840 7178'
}
</script>

<template>
  <section class="mb-12 pt-16">
    <div class="text-center mb-16">
      <h2 class="text-md-h4 text-h5 font-weight-bold">
        Есть сомнения?
      </h2>
      <p class="mt-2 text-secondary font-weight-semibold">
        Отвечаем на все часто задаваемые вопросы
      </p>
    </div>
    <div class="d-flex justify-center">
      <div style="max-width:800px">
        <VExpansionPanels>
          <VExpansionPanel v-for="item in items" :key="item.question">
            <VExpansionPanelTitle>
              <template #default="{ expanded }">
                {{ item.question }}
              </template>
            </VExpansionPanelTitle>
            <VExpansionPanelText>
              {{ item.answer }}
            </VExpansionPanelText>
          </VExpansionPanel>
        </VExpansionPanels>
      </div>
    </div>
    <div id="Contacts" class="text-center pt-15">
      <h3 class="text-md-h4 text-h5 font-weight-bold">
        Остались вопросы?
      </h3>
      <p class="mt-2 font-weight-semibold text-secondary">
        Если Вы не можете найти ответ в нашем FAQ, Вы можете связаться с нами.<br>Мы с радостью ответим Вам 🥰
      </p>

      <!-- contacts -->
      <VRow class="mt-4">
        <VCol v-for="contact in contactUs" :key="contact.icon" sm="4" cols="12">
          <VCard flat>
            <VCardText>
              <div v-if="contact.icon !== 'social-media'">
                <VAvatar rounded color="primary" variant="tonal" class="me-3">

                  <VIcon :icon="contact.icon" />
                </VAvatar>
              </div>
              <div v-else>
                <VAvatar rounded color="primary" variant="tonal" class="me-3">
                  <a href="https://www.instagram.com/demetra.systems" target="_blank">
                    <VIcon :icon="contact.iconInstagram" />
                  </a>
                </VAvatar>
                <VAvatar rounded color="primary" variant="tonal" class="me-3">
                  <a href="https://www.tiktok.com/@demetra.systems" target="_blank">
                    <VIcon :icon="contact.iconTiktok" />
                  </a>
                </VAvatar>
                <VAvatar rounded color="primary" variant="tonal" class="me-3">
                  <a href="https://www.youtube.com/@demetra8699" target="_blank">
                    <VIcon :icon="contact.iconYoutube" />
                  </a>
                </VAvatar>
              </div>
            </VCardText>
            <VCardText>
              <p v-if="contact.icon === 'tabler-mail'" class="text-h6 mb-2">
                <a href="mailto:1@demetra.work">1@demetra.work</a>
              </p>
              <p v-else-if="contact.icon === 'social-media'" class="text-h6 mb-2">
                <a>Наши соц.сети</a>
              </p>
              <p v-else class="text-h6 mb-2">
                <LandingPhone :phone="getPhone()"></LandingPhone>
              </p>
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
