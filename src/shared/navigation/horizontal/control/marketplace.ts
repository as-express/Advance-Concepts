export default [
  {
    title: 'nav.venues',
    label: 'Площадки',
    icon: { icon: 'tabler-box' },
    children: [
      {
        title: 'nav.promotion',
        label:'Акции',
        icon: { icon: 'tabler-message' },
        to: 'control-marketplace-promo',
        subject: 'Marketplace',
        action: 'MarketplacePromoForm',
      },
      {
        title: 'nav.commissions-kaspi',
        label: 'Комиссии KASPI',
        icon: { icon: 'tabler-message-2-check' },
        to: 'control-marketplace-kaspi-category-commission',
        subject: 'Marketplace',
        action: 'MarketplaceKaspiCategoryCommissionForm',
      },
      {
        title: 'nav.commissions-halyk',
        label: 'Комиссии HALYK',
        icon: { icon: 'tabler-message-2-check' },
        to: 'control-marketplace-halyk-category-commission',
        subject: 'Marketplace',
        action: 'MarketplaceKaspiCategoryCommissionForm',
      },
    ],
  },
]
