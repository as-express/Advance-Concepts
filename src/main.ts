/* eslint-disable import/order */
import '@/@iconify/icons-bundle'
import App from '@/App.vue'
import ability from '@/shared/plugins/casl/ability'
import i18n from '@/shared/plugins/i18n'
import layoutsPlugin from '@/shared/layouts'
import vuetify from '@/shared/plugins/vuetify'
import { loadFonts } from '@/shared/plugins/webfontloader'
import router from '@/app/router'
import '@/app/styles/styles.scss'
import '@/app/styles/index.css'
import { abilitiesPlugin } from '@casl/vue'
import '@core/scss/template/index.scss'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import VueSweetalert2 from 'vue-sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'
import mitt from 'mitt'
import { createHead } from '@vueuse/head'


loadFonts()

// Create vue app
const app = createApp(App)
const head = createHead()

// Use plugins
app.use(vuetify)
app.use(createPinia())
app.use(router)
app.use(head)
app.use(layoutsPlugin)
app.use(i18n)
app.use(abilitiesPlugin, ability, {
  useGlobalProperties: true,
})
app.use(VueSweetalert2)

const emitter = mitt()

app.provide('emitter', emitter)

// Mount vue app
app.mount('#app')
