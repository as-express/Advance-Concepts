export default [
  {
    title: 'nav.shop-kaspi',
    label: 'Магазины KASPI',
    icon: { icon: 'tabler-building-store' },
    to: { name: 'trade-shop-type', params: { type: 'kaspi' } },
    subject: 'KaspiShop',
    action: 'KaspiShopForm',
  },
  {
    title: 'nav.orders-kaspi',
    label: 'Товары KASPI',
    icon: { icon: 'tabler-package' },
    children: [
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
  {
    title: 'nav.reviewsKaspi',
    label: 'Отзывы KASPI',
    icon: { icon: 'tabler-messages' },
    to: 'trade-shop-kaspi-reviews',
    subject: 'Reviews',
    action: 'KaspiReviews',
  },

  // {
  //   title: 'Заказы',
  //   icon: { icon: 'tabler-shopping-cart' },
  //   to: 'trade-order',
  //   subject: 'Order',
  //   action: 'OrderRead',
  // },
  // {
  //   title: 'Сотрудники',
  //   icon: { icon: 'tabler-users' },
  //   to: 'users',
  //   action: 'EmployeeForm',
  //   subject: 'Employee',
  // },
  // {
  //   title: 'OMARKET',
  //   icon: { icon: 'tabler-list' },
  //   children: [
  //     {
  //       title: 'Магазины',
  //       icon: { icon: 'tabler-building-store' },
  //       to: 'omarket-shop',
  //       subject: 'OmarketShop',
  //       action: 'OmarketShopForm',
  //     },
  //     {
  //       title: 'Товары',
  //       icon: { icon: 'tabler-package' },
  //       to: 'omarket-product',
  //       subject: 'OmarketShop',
  //       action: 'OmarketShopProductForm',
  //     },
  //   ],
  // },
]
