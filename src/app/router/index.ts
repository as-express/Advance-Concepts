import { setupLayouts } from 'virtual:generated-layouts'
import { createRouter, createWebHistory } from 'vue-router'
import Landing from '@/views/landing/Landing.vue'
import { isUserLoggedIn } from './utils'
import routes from '~pages'
import { canNavigate } from '@layouts/plugins/casl'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Landing,

      // redirect: to => {
      //   const userData = JSON.parse(localStorage.getItem('userData') || '{}')
      //   const userRole = userData && userData.role ? userData.role : null
      //
      //   if (userRole === 'admin')
      //     return { name: 'dashboards-analytics' }
      //   if (userRole === 'client')
      //     return { name: 'access-control' }
      //
      //   return { name: 'login', query: to.query }
      // },
    },
    ...setupLayouts(routes),
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

const toSkip = ['/privacy-policy', '/payment-policy', '/policy', '/']

router.beforeEach((to, _, next) => {
  if (toSkip.includes(to.path)) return next()

  const isLoggedIn = isUserLoggedIn()
  if (!isLoggedIn && !to.meta.notRequireAuth) return next({ name: 'login', query: { to: to.name !== 'index' ? to.fullPath : undefined } })

  // if (!canNavigate(to) && !to.meta.notRequireAuth && !to.meta.notRequirePermission) {
  //   if (!isLoggedIn)
  //     return next({ name: 'login', query: { to: to.name !== 'index' ? to.fullPath : undefined } })

  //   return next({ name: 'not-access' })
  // }

  if (to.meta.redirectIfLoggedIn && isLoggedIn)
    next('/dashboard')

  return next()
})

export default router
