<script lang="ts" setup>
import { useGenerateImageVariant } from '@core/composable/useGenerateImageVariant'
import authV2LoginIllustrationLight from '@/assets/images/pages/auth-v2-login-illustration-light.png'
import authV2LoginIllustrationDark from '@/assets/images/pages/auth-v2-login-illustration-dark.png'
import authV2LoginIllustrationBorderedLight from '@/assets/images/pages/auth-v2-login-illustration-bordered-light.png'
import authV2LoginIllustrationBorderedDark from '@/assets/images/pages/auth-v2-login-illustration-bordered-dark.png'
import authV2MaskLight from '@/assets/images/pages/misc-mask-light.png'
import authV2MaskDark from '@/assets/images/pages/misc-mask-dark.png'
import formatUtils from '@/shared/format.utils'

const { formatNumber } = formatUtils()

const authThemeImg = useGenerateImageVariant(
  authV2LoginIllustrationLight,
  authV2LoginIllustrationDark,
  authV2LoginIllustrationBorderedLight,
  authV2LoginIllustrationBorderedDark,
  true,
)
const authThemeMask = useGenerateImageVariant(authV2MaskLight, authV2MaskDark)

interface Seller {
  name: string
  delivery: boolean
  deliveryText?: string
  pickup: boolean
  pickupText?: string
  myShop?: boolean
  rating: number
  reviews: number
  price: number
  smiles: any
}

const defaultSellers = [
  {
    name: 'Ваш магазин',
    delivery: true,
    deliveryText: 'сегодня',
    pickup: true,
    pickupText: 'сегодня',
    myShop: true,
    rating: 5,
    reviews: 4,
    price: 10498,
    smiles: [],
  },
  {
    name: 'AlgaTop',
    delivery: true,
    deliveryText: 'завтра',
    pickup: false,
    pickupText: 'сегодня',
    rating: 2,
    reviews: 9,
    price: 10500,
    smiles: [],
  },
  {
    name: 'Saleplus',
    delivery: true,
    deliveryText: '14 июля',
    pickup: false,
    rating: 3,
    reviews: 3,
    price: 10870,
    smiles: [],
  },
  {
    name: 'Salescout',
    delivery: true,
    deliveryText: 'завтра',
    pickup: true,
    pickupText: 'завтра',
    rating: 4,
    reviews: 3,
    price: 12000,
    smiles: [],
  },
  {
    name: 'iBot',
    delivery: false,
    pickup: true,
    pickupText: 'завтра',
    rating: 1,
    reviews: 3,
    price: 14000,
    smiles: [],
  },
]

const sellers: any = ref([...defaultSellers])

const adaptiveStepAmount = ref(1)

const getRandom = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min)) + min
}

setInterval(() => {
  adaptiveStepAmount.value = getRandom(1, 9)
}, 500)

const angrySmiles: string[] = ['😡', '😠', '🤬', '😭', '😰', '🤧']
const goodSmiles: string[] = ['😁', '🥳', '🤪', '🤩', '😆', '😎']

const counterPriceChange = ref(0)

setInterval(() => {
  counterPriceChange.value++
  sellers.value.forEach((seller: Seller, index: number) => {
    sellers.value[index].price = seller.price - 1

    // const check = getRandom(1, 3)
    // if (counterPriceChange.value > 2) {
    //   if (index !== 0 && check === 3) {
    //     if (index === 0)
    //       sellers.value[index].smiles.push(goodSmiles[getRandom(0, 5)])
    //   }
    // }
  })

  const randAngry = getRandom(1, sellers.value.length - 1)

  if (sellers.value[randAngry].smiles.length < 2)
    sellers.value[randAngry].smiles.push(angrySmiles[getRandom(0, 5)])

  if (counterPriceChange.value > 6) {
    if (sellers.value[0].smiles.length < 1)
      sellers.value[0].smiles.push(goodSmiles[getRandom(0, 5)])
  }

  if (counterPriceChange.value >= 10) {
    sellers.value = defaultSellers
    counterPriceChange.value = 0
  }
}, 3000)
</script>

<template>
  <section class="auth-wrapper">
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
              Поставим Ваш магазин на <span class="text-info">1 место</span
              ><br />
              и удержим Вас там
            </div>
          </div>
          <div class="d-flex flex-column gap-5">
            <div class="d-flex align-center">
              <VAvatar size="56" variant="outlined" color="info" class="mr-4">
                <VIcon size="42" icon="tabler-rocket" class="text-info" />
              </VAvatar>
              <div>
                <div class="font-weight-bold">Самая высокая скорость</div>
                <span class="text-secondary text-sm font-weight-semibold"
                  >Обход товаров - параллельно каждую минуту</span
                >
              </div>
            </div>
            <div class="d-flex align-center">
              <VAvatar size="56" variant="outlined" color="info" class="mr-4">
                <VIcon
                  size="42"
                  :icon="`tabler-box-multiple-${adaptiveStepAmount}`"
                  class="text-info"
                />
              </VAvatar>
              <div>
                <div class="font-weight-bold">Адаптивный шаг</div>
                <span class="text-secondary text-sm font-weight-semibold"
                  >Бот подбирает шаг на основе конкурентов</span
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
                  >Попробуйте все прелести DEMETRA бесплатно</span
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
        <VCol md="6" cols="12" class="d-flex">
          <div
            class="position-relative auth-bg rounded-lg w-100 mb-8 ms-0 d-flex align-center justify-center"
          >
            <div class="phone-graphic">
              <div class="phone-case">
                <div class="phone-container-outer">
                  <div class="phone-container-inner">
                    <div
                      class="pl-3 mb-3 mt-8 text-uppercase"
                      style="color: black"
                    >
                      Продавцы Halyk
                    </div>
                    <div class="phone-sellers">
                      <div
                        v-for="(item, index) in sellers"
                        :key="index"
                        class="seller-item pl-4 pt-3 pb-3 pr-3"
                      >
                        <div class="d-flex justify-space-between">
                          <div>
                            <div
                              class="seller-title d-flex gap-1 text-no-wrap align-center"
                              :class="item.myShop ? 'font-weight-bold' : ''"
                            >
                              {{ item.name }}
                              <div
                                v-for="(smile, indexSmile) in item.smiles"
                                :key="indexSmile"
                                class="smile-shaking"
                              >
                                {{ smile }}
                              </div>
                            </div>
                            <div class="d-flex align-center">
                              <div class="seller-rating d-flex">
                                <VIcon
                                  icon="tabler-star-filled"
                                  size="10"
                                  color="warning"
                                />
                                <VIcon
                                  :icon="`tabler-star${
                                    item.rating >= 2 ? '-filled' : ''
                                  }`"
                                  size="10"
                                  color="warning"
                                />
                                <VIcon
                                  :icon="`tabler-star${
                                    item.rating >= 3 ? '-filled' : ''
                                  }`"
                                  size="10"
                                  color="warning"
                                />
                                <VIcon
                                  :icon="`tabler-star${
                                    item.rating >= 4 ? '-filled' : ''
                                  }`"
                                  size="10"
                                  color="warning"
                                />
                                <VIcon
                                  :icon="`tabler-star${
                                    item.rating === 5 ? '-filled' : ''
                                  }`"
                                  size="10"
                                  color="warning"
                                />
                              </div>
                              <span
                                class="text-no-wrap ml-1 text-minimal"
                                style="margin-top: 1px"
                                >({{ item.reviews }} отзыва)</span
                              >
                            </div>
                            <Transition name="fade" mode="out-in">
                              <div
                                :key="item.price"
                                class="d-inline-block font-weight-semibold text-caption mt-1 px-1"
                              >
                                {{ formatNumber(item.price) }} ₸
                              </div>
                            </Transition>
                            <div class="text-caption text-minimal mt-1">
                              <div class="promo-price d-inline-block px-2">
                                {{ formatNumber(Math.round(item.price / 6)) }} ₸
                              </div>
                              <span class="ml-1 text-no-wrap">x 6 мес</span>
                            </div>
                          </div>
                          <div>
                            <div class="text-right">
                              <VBtn size="x-small" rounded="0"> Выбрать </VBtn>
                            </div>
                            <div class="delivery-info text-right mt-2">
                              <div v-if="item.delivery">
                                Доставка
                                <span class="font-weight-bold">{{
                                  item.deliveryText
                                }}</span>
                              </div>
                              <div v-if="item.pickup">
                                Самовывоз
                                <span class="font-weight-bold">
                                  {{ item.pickupText }}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="phone-footer">
                      <div
                        style="left: 0; bottom: 0; background: white"
                        class="position-absolute d-flex gap-2 justify-center w-100 pb-5 pt-5 border-t"
                      >
                        <VBtn
                          variant="outlined"
                          rounded="0"
                          class="pa-0 px-2 py-2"
                          :to="{ name: 'register' }"
                          style="
                            height: unset;
                            text-transform: inherit;
                            border-radius: 8px !important;
                            border-color: #0b6b3d;
                          "
                        >
                          <span style="color: #0b6b3d" class="font-weight-bold"
                            >В корзину</span
                          >
                        </VBtn>

                        <VBtn
                          rounded="0"
                          color="success"
                          class="pa-0 px-2 py-2"
                          :to="{ name: 'register' }"
                          style="
                            height: unset;
                            background: linear-gradient(
                              to right,
                              #2e8b57,
                              #0b6b3d
                            ) !important;

                            border-radius: 8px !important;
                            text-transform: inherit;
                          "
                        >
                          <span class="font-weight-semibold"
                            >Оформить сейчас</span
                          >
                        </VBtn>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <VImg :src="authThemeMask" class="auth-footer-mask" />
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
.sellers {
  width: 320px;
  overflow: hidden;
}
.seller-list {
  width: 310px;
  position: absolute;
  overflow: hidden;
  top: 0;
}
.seller-item {
  background: white;
  border-top: 1px solid #e5e5e5;
  color: black;
}

.seller-item button {
  background: #2aa55c !important;
  box-shadow: none !important;
  border-radius: 3px !important;
}

.delivery-info {
  font-size: 65%;
}

.seller-title {
  font-size: 90%;
  opacity: 1;
  color: black;
}
.promo-price {
  color: #2aa55c;
  font-weight: bold !important;
  font-size: larger;
  padding: 0 2px !important;
}
.text-minimal {
  font-size: 0.65rem !important;
}

.fade-enter-active,
.fade-leave-active {
  background-color: #8bc63fc4;
  border-radius: 2px;
  -webkit-transition: background-color 300ms linear;
  -ms-transition: background-color 300ms linear;
  transition: background-color 300ms linear;
}
.smile-shaking {
  font-size: 1.2rem;
  animation: vertical-shaking 0.7s infinite;
}
@keyframes vertical-shaking {
  0% {
    transform: translateY(0);
  }
  25% {
    transform: translateY(2px);
  }
  50% {
    transform: translateY(-2px);
  }
  75% {
    transform: translateY(2px);
  }
  100% {
    transform: translateY(0);
  }
}

body {
  background-repeat: repeat;
}

.phone-graphic {
  position: relative;
  width: 330px;
}
.phone-case {
  box-shadow: inset 3px 3px 8px #82dcff, inset 0 0 3px #082049,
    inset -3px -3px 8px 0px #002094, 6px 10px 15px #0000006b;
  border-radius: 50px;
  background: #138ac9;
  width: 330px;
  padding: 10px;
}
.phone-case:before {
  content: '';
  position: absolute;
  background: #138ac9;
  width: 5px;
  height: 30px;
  left: -5px;
  top: 140px;
  border-top-left-radius: 5px;
  border-bottom-left-radius: 5px;
  box-shadow: inset 4px 0px 2px #45b1ea;
}
.phone-case:after {
  content: '';
  position: absolute;
  background: #138ac9;
  width: 5px;
  height: 70px;
  left: 330px;
  top: 150px;
  border-top-right-radius: 5px;
  border-bottom-right-radius: 5px;
  box-shadow: inset 1px 0 4px #052152, inset -2px 3px 5px #2c9fdc,
    10px 10px 15px #0000006b;
}
.phone-container-outer {
  position: relative;
  border: 1px solid #8f8f8f;
  border-radius: 40px;
  box-shadow: inset 1px 1px 10px #ddd, inset 1px 1px 3px #8f8f8f,
    0 0 6px #1059a5;
  background-color: #000;
}
.phone-container-inner {
  position: relative;
  background: #fff;
  margin: 13px;
  border-radius: 30px;
  overflow: hidden;
  height: 573px;
}
.phone-container-outer:after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 300px;
  height: 450px;
  background: linear-gradient(
    130deg,
    rgba(255, 255, 255, 0.35) 0%,
    rgba(255, 255, 255, 0.2) 25%,
    rgba(255, 255, 255, 0) 25%
  );
  z-index: 5;
  border-radius: 40px;
}
.phone-container-inner:before {
  content: '';
  position: absolute;
  top: 0;
  background-color: #000;
  width: 110px;
  height: 17px;
  left: calc(50% - 55px);
  border-radius: 0 0 20px 20px;
  z-index: 2;
}

.phone-sellers {
  height: 520px;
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
  .phone-graphic {
    padding-top: 30px;
    padding-bottom: 30px;
  }
  .auth-footer-mask {
    display: none;
  }
}
</style>

<style lang="scss">
@use '@core/scss/template/pages/page-auth.scss';
</style>
