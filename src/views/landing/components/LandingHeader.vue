<script lang="ts" setup>
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'
import NavbarThemeSwitcher from '@/layouts/components/NavbarThemeSwitcher.vue'
import { onMounted } from 'vue'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'

const currentTheme = themeConfig.app.theme

const isOpenMenu = ref(false)

const router = useRouter()
const route = useRoute()

const scrollTo = async (id: string) => {
  await nextTick()
  const el = document.getElementById(id)
  if (el) {
    setTimeout(() => {
      // Добавляем задержку для большей уверенности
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

const pushTo = (page: string) => {
  router.push(page)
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
          <Menu as="div" class="relative inline-block text-left">
            <div>
              <MenuButton class="text-standart-theme cursor-pointer">
                Сервисы
                <VIcon icon="tabler-chevron-down" />
              </MenuButton>
            </div>

            <transition
              enter-active-class="transition ease-out duration-100"
              enter-from-class="transform opacity-0 scale-95"
              enter-to-class="transform opacity-100 scale-100"
              leave-active-class="transition ease-in duration-75"
              leave-from-class="transform opacity-100 scale-100"
              leave-to-class="transform opacity-0 scale-95"
            >
              <MenuItems
                class="absolute right-0 z-10 mt-2 w-56 auth-bg origin-top-right rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
              >
                <div class="py-1">
                  <MenuItem v-slot="{ active }">
                    <div
                      :class="[
                        active ? 'bg-gray-100 text-gray-900' : '',
                        'block px-4 py-2 text-sm cursor-pointer',
                      ]"
                      @click="pushTo('/analytics')"
                    >
                      Аналитика
                    </div>
                  </MenuItem>
                  <MenuItem v-slot="{ active }">
                    <div
                      :class="[
                        active ? 'bg-gray-100 text-gray-900' : '',
                        'block px-4 py-2 text-sm cursor-pointer',
                      ]"
                      @click="pushTo('/kaspireviews')"
                    >
                      KASPI отзывы
                    </div>
                  </MenuItem>
                  <MenuItem v-slot="{ active }">
                    <div
                      :class="[
                        active ? 'bg-gray-100 text-gray-900' : '',
                        'block px-4 py-2 text-sm cursor-pointer',
                      ]"
                      @click="pushTo('/analytics-new')"
                    >
                      Аналитика NEW
                    </div>
                  </MenuItem>
                </div>
              </MenuItems>
            </transition>
          </Menu>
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
          @click="pushTo('/analytics')"
        >
          Аналитика
        </div>
        <div
          class="text-standart-theme cursor-pointer"
          @click="pushTo('/kaspireviews')"
        >
          KASPI отзывы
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
