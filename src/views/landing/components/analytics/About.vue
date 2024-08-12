<script lang="ts" setup>
import Filters from '@/assets/images/landing/analytics/filters2.png'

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
  <section class="auth-wrapper auth-bg">
    <div class="layout-page-content pb-0 pt-0 pa-important">
      <div class="text-center mb-16">
        <div class="text-md-h4 text-h5 font-weight-bold">
          В чем ценность этой аналитики?
        </div>
      </div>
      <div
        class="rounded-lg media pa-important-2 w-100 mb-100 ms-0 d-flex align-center justify-center gap-20"
      >

          <div class="phone-graphic">
            <div class="phone-case">
              <div class="phone-container-outer">
                <div class="phone-container-inner">
                  <img :src="Filters" alt="" />
                </div>
              </div>
            </div>
          </div>
   
        <div class="text-center mb-16">
          <div class="text-md-h4 text-h5 font-weight-bold">
            Гибкие фильтры 🔍
          </div>
          <div class="mt-6 text-secondary font-weight-semibold text-start">
            Наши мощные и разнообразные фильтры позволяют вам <br />
            легко находить товары, которые cоответствуют именно <br />
            вашим требованиям.
          </div>
          <div class="mt-6 mb-10 text-secondary font-weight-semibold text-start">
            Будь то цена, категория или популярность, мы предоставим <br />
            вам все инструменты для эффективного поиска. Откройте <br />
            для себя идеальные товары быстро и удобно!
          </div>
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
      </div>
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
  background: #0089d0 !important;
  box-shadow: none !important;
  border-radius: 2px;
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
  background: #f8d347;
}
.text-minimal {
  font-size: 0.65rem !important;
}

.fade-enter-active,
.fade-leave-active {
  background-color: #e5ff61;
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

@media (max-width: 959px) {
  .media {
    flex-direction: column;
  }
}
</style>

<style lang="scss">
@use '@core/scss/template/pages/page-auth.scss';
</style>
