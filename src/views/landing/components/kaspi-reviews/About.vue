<script lang="ts" setup></script>

<template>
  <section id="WhyWe" class="mb-12 pt-16">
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
              <div>отправленные сообщения и видеть</div>
              <div>какой покупатель отсавил отзыв по</div>
              <div>рассылке</div>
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

    <VRow v-if="1 === 2">
      <VCol cols="12" md="4">
        <VCard class="text-standart-theme">
          <template #prepend>
            <div class="d-flex align-center">
              <VAvatar variant="elevated" color="warning" class="mr-4">
                <VIcon class="text-white" icon="tabler-heart" />
              </VAvatar>
              <div class="font-weight-bold">С любовью для продавцов</div>
            </div>
          </template>
          <VDivider />
          <VCardText>
            <div>Мы сами занимались продажей товаров</div>
            <div>Идеальная смесь - продавцы и IT профессионалы</div>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4" offset-md="2">
        <VCard class="text-standart-theme">
          <template #prepend>
            <div class="d-flex align-center">
              <VAvatar variant="elevated" color="warning" class="mr-4">
                <VIcon class="text-white" icon="tabler-user-heart" />
              </VAvatar>
              <div class="font-weight-bold">Личный менеджер</div>
            </div>
          </template>
          <VDivider />
          <VCardText>
            <div>С Вами на связи Ваш личный менеджер</div>
            <div>Отзывчив в решение любого вопроса 🥰</div>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard class="text-standart-theme">
          <template #prepend>
            <div class="d-flex align-center">
              <VAvatar variant="elevated" color="warning" class="mr-4">
                <VIcon class="text-white" icon="tabler-filter" />
              </VAvatar>
              <div class="font-weight-bold">Умные фильтра</div>
            </div>
          </template>
          <VDivider />
          <VCardText>
            <div>Фильтруйте товары по всем параметрам</div>
            <div>По магазинам, городам, предзаказу, мин. цене и т.д</div>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4" offset-md="2">
        <VCard class="text-standart-theme">
          <template #prepend>
            <div class="d-flex align-center">
              <VAvatar variant="elevated" color="warning" class="mr-4">
                <VIcon class="text-white" icon="tabler-circle-number-2" />
              </VAvatar>
              <div class="font-weight-bold">3 года на рынке</div>
            </div>
          </template>
          <VDivider />
          <VCardText>
            <div>
              <span class="font-weight-bold">DEMETRA</span> - самые первые на
              рынке
            </div>
            <div>Мы пережили любые трудности 💪</div>
          </VCardText>
        </VCard>
      </VCol>
      <VCol cols="12" md="4">
        <VCard class="text-standart-theme">
          <template #prepend>
            <div class="d-flex align-center">
              <VAvatar variant="elevated" color="warning" class="mr-4">
                <VIcon class="text-white" icon="tabler-mood-smile-beam" />
              </VAvatar>
              <div class="font-weight-bold">Самый широкий функционал</div>
            </div>
          </template>
          <VDivider />
          <VCardText>
            <div>Удобное управление товарами</div>
            <div>Контролируйте, выставляйте, снимайте и т.д</div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </section>
</template>

<style lang="css">
.adv {
  flex: 1 1 450px;
}
</style>
