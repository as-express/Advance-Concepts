export default [
  {
    title: 'KASPI',
    label: 'KASPI',
    icon: { icon: 'tabler-menu-2' },
    children: [
      {
        title: 'nav.shop-kaspi',
        label: 'Магазины KASPI',
        icon: { icon: 'tabler-building-store' },
        to: 'trade-shop-kaspi',
        subject: 'KaspiShop',
        action: 'KaspiShopForm',
      },
      {
        title: 'nav.orders-kaspi',
        icon: { icon: 'tabler-package' },
        to: 'trade-product',
        subject: 'KaspiShop',
        action: 'KaspiShopProductForm',
      },
      {
        title: 'nav.analytics-orders',
        icon: { icon: 'tabler-analyze' },
        to: 'trade-order',
        subject: 'Order',
        action: 'OrderRead',
      },
      {
        title: 'nav.reviewsKaspi',
        label: 'Отзывы KASPI',
        icon: { icon: 'tabler-messages' },
        to: 'trade-shop-kaspi-reviews',
        subject: 'Reviews',
        action: 'KaspiReviews',
      },
    ],
  },
  {
    title: 'HALYK',
    label: 'HALYK',
    icon: { icon: 'tabler-menu-2' },
    children: [
      {
        title: 'nav.shop-halyk',
        label: 'Магазины HALYK',
        icon: { icon: 'tabler-building-store' },
        to: 'trade-shop-halyk',
        subject: 'KaspiShop',
        action: 'KaspiShopForm',
      },
      {
        title: 'nav.orders-halyk',
        icon: { icon: 'tabler-package' },
        to: 'trade-halyk-product',
        subject: 'KaspiShop',
        action: 'KaspiShopProductForm',
      },
    ],
  },
  {
    title: 'nav.analytics',
    label: 'Аналитика товаров',
    icon: { icon: 'tabler-presentation-analytics' },
    to: 'trade-product-analytics',
    subject: 'ProductAnalytics',
    action: 'ProductAnalyticsRead',
  },
]
