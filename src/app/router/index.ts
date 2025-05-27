import { setupLayouts } from 'virtual:generated-layouts'
import { createRouter, createWebHistory } from 'vue-router'
import Landing from '@/views/landing/Landing.vue'
import AnalyticsLanding from '@/views/landing/AnalyticsLanding.vue'
import KaspiReviewsLanding from '@/views/landing/KaspiReviewsLanding.vue'
import { isUserLoggedIn } from './utils'
import routes from '~pages'
import { canNavigate } from '@layouts/plugins/casl'
import AnalyticsNewLanding from '@/views/landing/AnalyticsNewLanding.vue'
import HalykLanding from '@/views/landing/HalykLanding.vue'
import Blog from '@/views/blog/Blog.vue'
import ShopProducts from '@/views/shop/index.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Landing,
    },
    {
      path: '/blog',
      component: Blog,
    },
    {
      path: '/analytics',
      component: AnalyticsLanding,
    },
    {
      path: '/kaspireviews',
      component: KaspiReviewsLanding,
    },
    {
      path: '/analytics-new',
      component: AnalyticsNewLanding,
    },
    {
      path: '/halyk',
      component: HalykLanding,
    },
    {
      path: '/shop',
      component: ShopProducts,
    },
    ...setupLayouts(routes),
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

const toSkip = [
  '/privacy-policy',
  '/payment-policy',
  '/policy',
  '/',
  '/analytics',
  '/kaspireviews',
  '/analytics-new',
  '/halyk',
  '/blog',
  '/shop',
  '/post/1',
  '/post/2',
  '/post/3',
  '/post/4',
]

router.beforeEach((to, _, next) => {
  if (toSkip.includes(to.path)) return next()

  const isLoggedIn = isUserLoggedIn()
  if (!isLoggedIn && !to.meta.notRequireAuth) {
    return next({
      name: 'login',
      query: { to: to.name !== 'index' ? to.fullPath : undefined },
    })
  }

  if (
    !canNavigate(to) &&
    !to.meta.notRequireAuth &&
    !to.meta.notRequirePermission
  ) {
    if (!isLoggedIn)
      return next({
        name: 'login',
        query: { to: to.name !== 'index' ? to.fullPath : undefined },
      })

    return next({ name: 'not-access' })
  }

  if (to.meta.redirectIfLoggedIn && isLoggedIn) next('/dashboard')

  return next()
})

export default router
