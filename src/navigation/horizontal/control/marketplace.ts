export default [
  {
    title: 'Площадки',
    icon: { icon: 'tabler-box' },
    children: [
      {
        title: 'Акции',
        icon: { icon: 'tabler-message' },
        to: 'control-marketplace-promo',
        subject: 'Marketplace',
        action: 'MarketplacePromoForm',
      },
      {
        title: 'Комиссии KASPI',
        icon: { icon: 'tabler-message-2-check' },
        to: 'control-marketplace-kaspi-category-commission',
        subject: 'Marketplace',
        action: 'MarketplaceKaspiCategoryCommissionForm',
      },
    ],
  },
]
