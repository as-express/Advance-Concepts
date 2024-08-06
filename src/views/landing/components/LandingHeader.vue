<script lang="ts" setup>
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'
import NavbarThemeSwitcher from '@/layouts/components/NavbarThemeSwitcher.vue'
import { onMounted } from 'vue'

const currentTheme = themeConfig.app.theme

const isOpenMenu = ref(false)

const router = useRouter()
const route = useRoute()

const scrollTo = async (id: string) => {
  await nextTick()
  const el = document.getElementById(id)
  if (el) {
    setTimeout(() => { // Добавляем задержку для большей уверенности
      el.scrollIntoView({ behavior: 'smooth' })
      isOpenMenu.value = false
    }, 100)
  }
}

onMounted(async () => {
  if (route.query.scrollTo) {
    scrollTo(route.query.scrollTo as string)
  }
})


const pushToAnalytics = () => {
  router.push('/analytics')
}
</script>

<template>
  <div
    class="position-fixed w-100"
    style="
      z-index: 1001;
      background-color: rgb(var(--v-theme-surface), 0.9);
      backdrop-filter: blur(6px);
    "
  >
    <div class="layout-navbar" style="block-size: 76px">
      <div class="navbar-content-container">
        <div class="app-logo d-flex align-center pt-3 pb-3">
          <VNodeRenderer
            :nodes="
              currentTheme === 'dark'
                ? themeConfig.app.logo
                : themeConfig.app.logoLight
            "
          />
        </div>
        <div class="ml-12 gap-8 d-none d-lg-flex">
          <div
            class="text-standart-theme cursor-pointer"
            @click="scrollTo('WhyWe')"
          >
            Почему мы
          </div>
          <div
            class="text-standart-theme cursor-pointer"
            @click="scrollTo('Work')"
          >
            Как начать
          </div>
          <div
            class="text-standart-theme cursor-pointer"
            @click="pushToAnalytics()"
          >
            Аналитика
          </div>
          <div
            class="text-standart-theme cursor-pointer"
            @click="scrollTo('Reviews')"
          >
            Отзывы
          </div>
          <div
            class="text-standart-theme cursor-pointer"
            @click="scrollTo('Tariffs')"
          >
            Тарифы
          </div>
          <div
            class="text-standart-theme cursor-pointer"
            @click="scrollTo('Contacts')"
          >
            Контакты
          </div>
        </div>
        <VSpacer />
        <NavbarThemeSwitcher />
        <div class="d-none d-sm-block">
          <VBtn variant="text" class="mr-2" :to="{ name: 'login' }">
            Вход
          </VBtn>
          <VBtn variant="outlined" color="success" :to="{ name: 'register' }">
            Попробовать <span class="ml-1 d-none d-md-block">бесплатно</span>
          </VBtn>
        </div>
        <div class="ml-1 d-lg-none d-block">
          <VBtn
            icon="tabler-menu-2"
            color="info"
            variant="plain"
            rounded="sm"
            @click="isOpenMenu = !isOpenMenu"
          />
        </div>
      </div>
    </div>
    <div v-show="isOpenMenu" class="pt-4 pb-4 border-b d-lg-none">
      <div class="d-flex flex-column align-center gap-4">
        <div
          class="text-standart-theme cursor-pointer"
          @click="scrollTo('WhyWe')"
        >
          Почему мы
        </div>
        <div
          class="text-standart-theme cursor-pointer"
          @click="scrollTo('Work')"
        >
          Как начать
        </div>
        <div
            class="text-standart-theme cursor-pointer"
            @click="pushToAnalytics()"
          >
            Аналитика
          </div>
        <div
          class="text-standart-theme cursor-pointer"
          @click="scrollTo('Reviews')"
        >
          Отзывы
        </div>
        <div
          class="text-standart-theme cursor-pointer"
          @click="scrollTo('Tariffs')"
        >
          Тарифы
        </div>
        <div
          class="text-standart-theme cursor-pointer"
          @click="scrollTo('Contacts')"
        >
          Контакты
        </div>
      </div>
      <div class="d-sm-none d-flex justify-center mt-4 mb-1">
        <VBtn variant="text" class="mr-2" :to="{ name: 'login' }"> Вход </VBtn>
        <VBtn variant="outlined" color="success" :to="{ name: 'register' }">
          Попробовать <span class="ml-1 d-none d-md-block">бесплатно</span>
        </VBtn>
      </div>
    </div>
  </div>
</template>

<style lang="scss"></style>
