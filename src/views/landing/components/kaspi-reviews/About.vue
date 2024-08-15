<script lang="ts" setup></script>

<template>
  <section id="WhyWeR" class="mb-12 pt-16">
    <div class="text-center mb-16">
      <div class="text-md-h4 text-h5 font-weight-bold">
        Преимущества работы с нами
      </div>
    </div>
    <div class="d-flex justify-center">
      <div class="d-flex gap-6 flex-wrap" style="max-width: 1000px">
        <div class="adv">
          <VCard class="text-standart-theme h-100">
            <template #prepend>
              <div class="d-flex align-center">
                <VAvatar variant="elevated" color="primary" class="mr-4">
                  <VIcon class="text-white" icon="tabler-filters" />
                </VAvatar>
                <div class="font-weight-bold">Гибкие настройки</div>
              </div>
            </template>
            <VDivider />
            <VCardText>
              <div>Вы можете создавать собственные</div>
              <div>уникальные шаблоны сообщений</div>
              <div>под ваш магазин и редактировать их</div>
            </VCardText>
          </VCard>
        </div>
        <div class="adv">
          <VCard class="text-standart-theme">
            <template #prepend>
              <div class="d-flex align-center">
                <VAvatar variant="elevated" color="primary" class="mr-4">
                  <VIcon class="text-white" icon="tabler-heart-handshake" />
                </VAvatar>
                <div class="font-weight-bold">Прозрачный результат</div>
              </div>
            </template>
            <VDivider />
            <VCardText>
              <div>Вы можете отслеживать все</div>
              <div>сообщения и видеть какой </div>
              <div>покупатель оставил отзыв по рассылке</div>
              <div></div>
            </VCardText>
          </VCard>
        </div>
        <div class="adv">
          <VCard class="text-standart-theme">
            <template #prepend>
              <div class="d-flex align-center">
                <VAvatar variant="elevated" color="primary" class="mr-4">
                  <VIcon class="text-white" icon="tabler-briefcase" />
                </VAvatar>
                <div class="font-weight-bold">Комплексная работа</div>
              </div>
            </template>
            <VDivider />
            <VCardText>
              <div>Наш сервис поможет вам автоматизировать</div>
              <div>каждый этап в вашем бизнесе</div>
            </VCardText>
          </VCard>
        </div>
        <div class="adv">
          <VCard class="text-standart-theme">
            <template #prepend>
              <div class="d-flex align-center">
                <VAvatar variant="elevated" color="primary" class="mr-4">
                  <VIcon class="text-white" icon="tabler-user-heart" />
                </VAvatar>
                <div class="font-weight-bold">Личный менеджер</div>
              </div>
            </template>
            <VDivider />
            <VCardText>
              <div>С Вами всегда на связи Ваш личный менеджер</div>
              <div>Отзывчив в решение любого вопроса 🥰</div>
            </VCardText>
          </VCard>
        </div>
      </div>
    </div>
    <div class="d-flex justify-center">
      <div class="www">
        <VCard class="mt-5 text-center" title="Отзывы в KASPI">
          <VCardText class="d-flex flex-column align-center gap-4">
            <div class="text-xl">Улучшим ваш рейтинг</div>
            <div class="">20 000 ₸</div>
            <VBtn :to="{ name: 'register' }" class="pulse-btn-info mt-2">
              Подключить
            </VBtn>
          </VCardText>
        </VCard>
      </div>
    </div>
  </section>
</template>

<style lang="css" scoped>
.adv {
  flex: 1 1 450px;
}

.www {
  width: 480px;
}
</style>
