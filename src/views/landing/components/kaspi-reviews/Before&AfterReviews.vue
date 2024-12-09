<script lang="ts" setup>
import formatUtils from '@/shared/format.utils'
import senderRequest, { RequestResult } from '@/shared/request'

const { formatNumber } = formatUtils()
const { sendGet } = senderRequest()

const sentReviews = ref()
const sentMessages = ref()

const fetchReviews = async () => {
  const { requestStatus, data } = <RequestResult>(
    await sendGet('general/landing/get-kaspi-review-stats', {})
  )
  if (requestStatus) {
    sentMessages.value = data.totalSentMessages
    sentReviews.value = data.totalSentReviews
  }
}

fetchReviews()
</script>

<template>
  <section id="HowToStartR">
    <div class="text-center mb-16 mt-32">
      <div class="text-md-h4 text-h5 font-weight-bold">
        Растет рейтинг - растет доход
      </div>
    </div>
    <div class="d-flex justify-center gap-10 media">
      <div class="d-flex flex-column media2 www">
        <div class="h-100">
          <VCard class="pa-4">
            <VCardText>
              <!-- <div class="d-flex align-center gap-5">
                <div
                  class="text-4xl font-weight-black bg-light-success pa-6 media-padding rounded text-success"
                >
                  70%
                </div>
                <div class="text-3xl text-center media-text">
                  покупателей оставляют положительные отзывы после нашей
                  рассылки
                </div>
              </div>
              <VProgressLinear
                class="mt-3"
                color="primary"
                height="22"
                model-value="70"
                rounded="lg"
              >
              </VProgressLinear> -->
              <div class="text-md-h5 text-h4 font-weight-bold">Цифры о нас</div>
              <div class="text-md-h6 text-h5 font-weight-semibold mt-2">
                Стабильный и надежный сервис
              </div>
              <div class="d-flex mt-10 justify-center gap-8">
                <VCard class="px-8 py-4 w-50 d-flex align-center gap-6">
                  <div>
                    <VIcon icon="tabler-messages" :size="34" />
                  </div>
                  <div class="d-flex flex-column gap-4">
                    <span class="text-md-h4 text-h5 font-weight-bold"
                      >{{ formatNumber(sentMessages) }}
                    </span>
                    <span class="text-secondary text-md font-weight-semibold"
                      >Отправлено сообщений</span
                    >
                  </div>
                </VCard>
                <VCard class="px-8 py-4 w-50 d-flex align-center gap-6">
                  <div>
                    <VIcon icon="tabler-message-plus" :size="34" />
                  </div>
                  <div class="d-flex flex-column gap-4">
                    <span class="text-md-h4 text-h5 font-weight-bold"
                      >{{ formatNumber(sentReviews) }}
                    </span>
                    <span class="text-secondary text-md font-weight-semibold"
                      >Оставлено отзывов</span
                    >
                  </div>
                </VCard>
              </div>
              <div class="d-flex justify-space-between py-3"></div>
            </VCardText>
          </VCard>
        </div>
        <div>
          <VCard
            id="works"
            class="relative bg-surface py-5 sm:py-16 lg:py-24 rounded mt-1"
          >
            <div class="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
              <div class="max-w-2xl mx-auto text-center">
                <div
                  class="text-4xl font-extrabold mx-auto md:text-6xl lg:text-5xl"
                >
                  Как начать?
                </div>
                <span class="text-sm">Вам понадобится 10 минут</span>
              </div>
              <div class="relative mt-12 lg:mt-20">
                <div
                  class="absolute inset-x-0 hidden xl:px-44 top-2 md:block md:px-20 lg:px-28"
                >
                  <img
                    alt=""
                    loading="lazy"
                    width="1000"
                    height="500"
                    decoding="async"
                    data-nimg="1"
                    class="w-full"
                    style="color: transparent"
                    src="https://cdn.rareblocks.xyz/collection/celebration/images/steps/2/curved-dotted-line.svg"
                  />
                </div>
                <div
                  class="relative grid grid-cols-1 text-center gap-y-12 md:grid-cols-3 gap-x-12"
                >
                  <div>
                    <div
                      class="flex items-center justify-center w-16 h-16 mx-auto bg-white border-2 border-gray-200 rounded-full shadow"
                    >
                      <span class="text-xl font-semibold text-gray-700">1</span>
                    </div>
                    <div
                      class="mt-6 text-xl font-semibold leading-tight md:mt-10"
                    >
                      Регистрация
                    </div>
                    <p class="mt-4">
                      На Вашу эл.почту придет логин и пароль для входа
                    </p>
                  </div>
                  <div>
                    <div
                      class="flex items-center justify-center w-16 h-16 mx-auto bg-white border-2 border-gray-200 rounded-full shadow"
                    >
                      <span class="text-xl font-semibold text-gray-700">2</span>
                    </div>
                    <div
                      class="mt-6 text-xl font-semibold leading-tight md:mt-10"
                    >
                      Добавление магазина
                    </div>
                    <p class="mt-4">
                      Менеджер отправит вам видео инструкции, чтобы вам было
                      максимально удобно
                    </p>
                  </div>
                  <div>
                    <div
                      class="flex items-center justify-center w-16 h-16 mx-auto bg-white border-2 border-gray-200 rounded-full shadow"
                    >
                      <span class="text-xl font-semibold text-gray-700">3</span>
                    </div>
                    <div
                      class="mt-6 text-xl font-semibold leading-tight md:mt-10"
                    >
                      Настройка шаблона
                    </div>
                    <p class="mt-4">
                      После написания шаблона, бот отправляет рассылку вашим
                      покупателям
                    </p>
                  </div>
                  <div></div>
                  <div class="mb-10">
                    <VBtn
                      class="mt-6 pulse-btn-info"
                      color="info"
                      size="large"
                      :to="{ name: 'register' }"
                    >
                      Попробовать бесплатно
                    </VBtn>
                  </div>
                </div>
              </div>
            </div>
            <div
              class="absolute inset-0 m-auto max-w-xs h-[357px] blur-[118px] sm:max-w-md md:max-w-lg"
              style="
                background: radial-gradient(
                  1.89deg,
                  rgba(34, 78, 95, 0.4) -1000%,
                  rgba(191, 227, 205, 0.26) 1500.74%,
                  rgba(34, 140, 165, 0.41) 56.49%,
                  rgba(28, 47, 99, 0.11) 1150.91%
                );
              "
            ></div>
          </VCard>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.imagercont {
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  width: 100%;
  height: 100%;
}

.imagercont img {
  width: 100%;
  height: 100%;
}

.www {
  max-width: 65% !important;
}

@media (max-width: 992px) {
  .media {
    flex-direction: column;
    gap: 20px;
  }

  .www {
    max-width: 100% !important;
  }

  .media2 {
    gap: 20px;
  }

  .media-text {
    font-size: 14px;
  }

  .media-padding {
    padding: 9px !important;
    font-size: 30px;
  }

  .media3 {
    margin: auto;
    width: 100% !important;
  }
}
</style>
