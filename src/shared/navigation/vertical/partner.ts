export default [
  {
    title: 'Рабочий стол',
    icon: { icon: 'tabler-heart-rate-monitor' },
    to: 'dashboard',
  },
  { heading: 'Торговля' },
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
    to: 'trade-product',
    subject: 'KaspiShop',
    action: 'KaspiShopProductForm',
  },
  // { heading: 'Остальное' },
  // {
  //   title: 'Сотрудники',
  //   icon: { icon: 'tabler-users' },
  //   to: 'users',
  //   action: 'EmployeeForm',
  //   subject: 'Employee',
  // },
  // {
  //   title: 'Аналитика товаров',
  //   icon: { icon: 'tabler-presentation-analytics' },
  //   to: 'trade-product-analytics',
  //   subject: 'ProductAnalytics',
  //   action: 'ProductAnalyticsRead',
  // },
]
