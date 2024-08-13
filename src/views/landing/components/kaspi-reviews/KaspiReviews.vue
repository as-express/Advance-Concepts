<script lang="ts" setup>
import BaseFormatDate from '@/views/components/ui/BaseFormatDate.vue'
import {
  MessageStatus,
} from '@/shared/kaspi-reviews/interfaces'

import { themeConfig } from '@themeConfig'

const theme = computed({
  get() {
    return themeConfig.app.theme.value
  },
  set(value: typeof themeConfig.app.theme.value) {
    themeConfig.app.theme.value = value
    localStorage.setItem(`${themeConfig.app.title}-theme`, value.toString())
  },
})

const shop = {
  name: 'Ваш магазин',
  createdDate: "13 августа 2024, 15:40",
}

const showAr = ref(false)


const stats = {
  sentMessages: 200,
  waitingMessages: 2,
  commented: 109,
}

const type = ref(MessageStatus.SENT)

const currentTab = computed(() => {
  return !type.value || type.value === MessageStatus.SENT ? 0 : 1
})

const perPage = ref(10)

const filterMessagesType = (typeVar: MessageStatus) => {
  type.value = typeVar
}

enum MessageTransport {
  WHATSAPP = 'whatsapp',
}

const sentMessages = [
  {
    id: 1,
    text: 'Здравствуйте! Благодарим вас за покупку и будем рады,если вы оставите отзыв на ваш заказ🫶🏻',
    status: MessageStatus.SENT,
    sentDate: new Date(),
    code: '112231123',
    customerName: 'Азамат',
    customerLastName: 'Кайрат',
    customerCellPhone: '77077787787',
    transport: MessageTransport.WHATSAPP,
    reviewUrl: 'Ссылка на отзыв',
  },
  {
    id: 1,
    text: 'Добрый день! Спасибо,что выбрали наш магазин! Для нас очень важно ваше мнение и мы будем благодарны,если вы оцените ваш заказ в KASPI',
    status: MessageStatus.SENT,
    sentDate: new Date(Date.now() - 80000000),
    code: '112231123',
    customerName: 'Анна',
    customerLastName: 'Ищенко',
    customerCellPhone: '77077787787',
    transport: MessageTransport.WHATSAPP,
    reviewUrl: 'Ссылка на отзыв',
  },
]

const waitingMessages = [
  {
    id: 1,
    text: 'Уважаемый клиент! Спасибо вам за покупку.  Будем Вам благодарны, если вы оставите нам отзыв о товаре!',
    status: MessageStatus.WAITING,
    sentDate: null,
    code: '112231123',
    customerName: 'Айжан',
    customerLastName: 'Канатова',
    customerCellPhone: '77077787787',
    transport: MessageTransport.WHATSAPP,
    reviewUrl: 'Ссылка на отзыв',
  },
  {
    id: 1,
    text: 'Здравствуйте! Благодарим вас за покупку и будем рады,если вы оставите отзыв на ваш заказ',
    status: MessageStatus.WAITING,
    sentDate: null,
    code: '112231123',
    customerName: 'Максим',
    customerLastName: 'Козлов',
    customerCellPhone: '77077787787',
    transport: MessageTransport.WHATSAPP,
    reviewUrl: 'Ссылка на отзыв',
  },
]

const messages = ref(sentMessages)
const getTransportColor = (color: MessageTransport) => {
  switch (color) {
    case MessageTransport.WHATSAPP:
      return '#25D366'
    default:
      return 'info'
  }
}

watch(currentTab, () => {
  if (currentTab.value === 1) messages.value = waitingMessages
  else messages.value = sentMessages
})
</script>

<template>
  <section class="auth-wrapper pb-20">
    <div class="layout-page-content pb-0 pt-0">
      <VRow no-gutters class="auth-wrapper">
        <VCol
          cols="12"
          md="6"
          class="d-flex flex-column justify-center gap-14 pl-lg-2"
        >
          <div class="mt-14 mt-md-0">
            <div
              class="text-h6 text-md-h5 text-lg-h4 font-weight-bold mt-14 mt-md-0"
            >
              Автоматизируем процесс
              <br />
              обратной связи с покупателем
            </div>
          </div>
          <div class="d-flex flex-column gap-5">
            <div class="d-flex align-center">
              <VAvatar size="56" variant="outlined" color="info" class="mr-4">
                <VIcon size="42" icon="tabler-crown" class="text-info" />
              </VAvatar>
              <div>
                <div class="font-weight-bold">Делегирование</div>
                <span class="text-secondary text-sm font-weight-semibold"
                  >Оставьте рутинную работу на нас</span
                >
              </div>
            </div>
            <div class="d-flex align-center">
              <VAvatar size="56" variant="outlined" color="info" class="mr-4">
                <VIcon size="42" :icon="`tabler-message`" class="text-info" />
              </VAvatar>
              <div>
                <div class="font-weight-bold">Конструктор сообщений</div>
                <span class="text-secondary text-sm font-weight-semibold"
                  >Создавайте шаблоны сообщения в удобном конструкторе</span
                >
              </div>
            </div>
            <div class="d-flex align-center">
              <VAvatar size="56" variant="outlined" color="info" class="mr-4">
                <VIcon size="42" icon="tabler-recycle" class="text-info" />
              </VAvatar>
              <div>
                <div class="font-weight-bold">Отслеживайте конверсию</div>
                <span class="text-secondary text-sm font-weight-semibold"
                  >Мы ведем отчет отзывов, оставленных по нашей ссылке</span
                >
              </div>
            </div>
            <div class="d-flex align-center">
              <VAvatar size="56" variant="outlined" color="info" class="mr-4">
                <VIcon size="42" icon="tabler-flame" class="text-info" />
              </VAvatar>
              <div>
                <div class="font-weight-bold">Пробный период 3 дня</div>
                <span class="text-secondary text-sm font-weight-semibold"
                  >Попробуйте все прелести наших функций бесплатно</span
                >
              </div>
            </div>
          </div>
          <div>
            <div>
              <VBtn
                style="width: 300px"
                class="pulse-btn-success"
                color="success"
                size="large"
                :to="{ name: 'register' }"
              >
                Попробовать бесплатно
              </VBtn>
            </div>
            <div class="d-flex flex-column mt-6">
              <div class="d-flex flex-column gap-1">
                <div class="font-weight-semibold">
                  <div class="mt-2">Пользуетесь другой системой? 🤯</div>
                  <div>
                    Перенесём и активируем тариф на оплаченный срок - бесплатно!
                  </div>
                </div>
              </div>
            </div>
          </div>
        </VCol>
        <VCol md="6" cols="12" class="d-flex auth-bg">
          <div
            class="rounded-lg media pa-important-2 w-100 mb-100 ms-0 d-flex align-center justify-center gap-20"
          >
            <div
              :class="
                theme === 'light'
                  ? 'relative border-gray-800 dark:border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl'
                  : 'relative border-black dark:border-black bg-black border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl'
              "
            >
              <div
                :class="
                  theme === 'light'
                    ? 'w-[148px] zz h-[18px] bg-gray-800 top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute'
                    : 'w-[148px] zz h-[18px] bg-black top-0 rounded-b-[1rem] left-1/2 -translate-x-1/2 absolute'
                "
              ></div>
              <div
                :class="
                  theme === 'light'
                    ? 'h-[46px] w-[3px] bg-gray-800 absolute -start-[17px] top-[124px] rounded-s-lg'
                    : 'h-[46px] w-[3px] bg-black absolute -start-[17px] top-[124px] rounded-s-lg'
                "
              ></div>
              <div
                :class="
                  theme === 'light'
                    ? 'h-[46px] w-[3px] bg-gray-800 absolute -start-[17px] top-[178px] rounded-s-lg'
                    : 'h-[46px] w-[3px] bg-black absolute -start-[17px] top-[178px] rounded-s-lg'
                "
              ></div>
              <div
                :class="
                  theme === 'light'
                    ? 'h-[64px] w-[3px] bg-gray-800 absolute -end-[17px] top-[142px] rounded-e-lg'
                    : 'h-[64px] w-[3px] bg-black absolute -end-[17px] top-[142px] rounded-e-lg'
                "
              ></div>
              <div
                :class="
                  theme === 'light'
                    ? 'rounded-[2rem] overflow-hidden w-[272px] h-[572px] bg-white dark:bg-gray-800'
                    : 'rounded-[2rem] overflow-hidden w-[272px] h-[572px] bg-white dark:bg-black'
                "
              >
                <div class="pa-3 pt-5 auth-wrapper">
                  <VCard class="d-flex align-center h-5">
                    <VSelect
                      :v-model="'Ваш магазин'"
                      class="font-weight-medium"
                      :items="['Ваш магазин']"
                      item-title="name"
                      :item-value="(item) => item"
                      placeholder="Ваш магазин"
                      variant="text"
                    />
                  </VCard>
                  <VCard class="mt-6">
                    <div class="d-flex flex-column align-center">
                      <div class="d-flex align-center pa-4">
                        {{ shop.name }}
                      </div>
                      <div class="w-100 text-sm">
                        <div
                          class="d-flex justify-space-between border-b pb-1 px-4"
                        >
                          <span>Добавлен</span>
                          <span class="text-sm"> 13 августа 2024, 15:40</span>
                        </div>
                        <div
                          class="d-flex justify-space-between border-b pb-1 mt-1 px-4"
                        >
                          <span>Статус</span>
                          <span class="text-success"> Активен </span>
                        </div>
                        <div class="border-b">
                          <div class="d-flex justify-space-between my-1 px-4">
                            <span>Отправлено</span>
                            <span class="font-weight-medium"
                              >{{ stats.sentMessages }} шт</span
                            >
                          </div>
                          <div class="d-flex justify-space-between mb-1 px-4">
                            <span>Отправлено</span>
                            <span class="font-weight-medium"
                              >{{ stats.commented }} шт</span
                            >
                          </div>
                          <div class="d-flex justify-space-between mb-1 px-4">
                            <span>В очереди</span>
                            <span class="font-weight-medium"
                              >{{
                                stats.waitingMessages
                                  ? stats.waitingMessages
                                  : 0
                              }}
                              шт</span
                            >
                          </div>
                        </div>
                      </div>
                    </div>
                  </VCard>
                  <VCard class="mt-2">
                    <VTabs v-model="currentTab" :showArrows="showAr">
                      <VTab
                        :color="
                          !type || type === MessageStatus.SENT
                            ? 'primary'
                            : 'default'
                        "
                        class="sss"
                        @click="filterMessagesType(MessageStatus.SENT)"
                      >
                        Отправленные
                      </VTab>
                      <VTab
                        :color="
                          type === MessageStatus.WAITING
                            ? 'primary'
                            : 'secondary'
                        "
                        class="sss"
                        @click="filterMessagesType(MessageStatus.WAITING)"
                      >
                        В очереди
                      </VTab>
                    </VTabs>
                    <div
                      v-for="(message, index) in messages"
                      class="d-flex flex-column"
                    >
                      <div class="w-100 py-4">
                        <div class="px-4">
                          <VDivider v-if="index !== 0" class="mb-2" />
                          <div class="d-flex align-center gap-3">
                            <VAvatar
                              size="25"
                              variant="outlined"
                              :color="
                                message.status !== MessageStatus.SENT
                                  ? 'secondary'
                                  : 'primary'
                              "
                            >
                              <VIcon icon="tabler-user" />
                            </VAvatar>

                            <div class="d-flex flex-column justify-center">
                              <div class="font-weight-bold text-sm">
                                {{ message.customerName }}
                                {{ message.customerLastName }}
                              </div>
                              <BaseFormatDate
                                v-if="message?.sentDate"
                                class="text-sm text-secondary"
                                :date="message.sentDate"
                              />
                            </div>
                          </div>
                          <p class="mb-0 mt-2 font-weight-medium text-sm">
                            {{ message.text }}.
                            <span
                              :href="message.reviewUrl"
                              class="text-sm text-primary cursor-pointer"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {{ message.reviewUrl }}
                            </span>
                          </p>
                          <div class="mt-2 d-flex gap-2">
                            <VChip
                              size="small"
                              rounded="0"
                              v-if="message?.transport"
                              :color="getTransportColor(message.transport)"
                            >
                              {{ message.transport }}
                            </VChip>
                            <VChip
                              size="small"
                              rounded="0"
                              v-if="!message?.sentDate"
                              color="info"
                            >
                              В очереди
                            </VChip>
                          </div>
                        </div>
                      </div>
                    </div>
                    <VDivider />
                  </VCard>
                </div>
              </div>
            </div>
          </div>
        </VCol>
      </VRow>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.main-block {
  min-block-size: 100vh;
}

.pa-important {
  padding-top: 5rem !important;
}

.zz {
  z-index: 10;
}

.ss {
  box-sizing: border-box !important;
}

.sss {
  font-size: 9px !important;
}

.v-slide-group__next,
.v-slide-group__prev {
  display: hidden !important;
}

@media (max-width: 992px) {
  .media {
    display: flex;
    flex-direction: column;
  }
}

@media (min-width: 960px) {
  .auth-bg {
    margin-top: 108px;
  }
}
@media (max-width: 959px) {
  .auth-bg {
    margin-top: 20px;
    background-color: transparent;
  }
}
</style>

<style lang="scss">
@use '@core/scss/template/pages/page-auth.scss';
</style>
