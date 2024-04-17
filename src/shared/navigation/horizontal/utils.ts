export default [
  {
    title: 'nav.tools',
    label: 'Инструменты',
    icon: { icon: 'tabler-list' },
    children: [
      // {
      //   title: 'Статистика продаж',
      //   icon: { icon: 'tabler-chart-histogram' },
      //   to: { name: 'trade-order-analytics' },
      //   subject: 'KaspiShop',
      //   action: 'KaspiShopForm',
      // },
      {
        label: 'nav.analytics',
        title: 'Аналитика товаров',
        icon: { icon: 'tabler-presentation-analytics' },
        to: 'trade-product-analytics',
        subject: 'ProductAnalytics',
        action: 'ProductAnalyticsRead',
      },

      {
        title: 'nav.leftovers',
        label: 'Остатки',
        icon: { icon: 'tabler-packages' },
        to: { name: 'trade-leftover' },
        subject: 'Leftover',
        action: 'LeftoverForm',
      },

      // {
      //   title: 'Финансы',
      //   icon: { icon: 'tabler-chart-donut' },
      //   to: 'finance',
      //   subject: 'Finance',
      //   action: 'FinanceForm',
      // },

      // {
      //   title: 'Парсер маржинальности',
      //   icon: { icon: 'tabler-webhook' },
      //   to: { name: 'trade-product-margin-parser' },
      //   subject: 'MarginParser',
      //   action: 'MarginParserForm',
      // },
    ],
  },
]
