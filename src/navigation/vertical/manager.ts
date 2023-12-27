export default [
  {
    title: 'Рабочий стол',
    icon: { icon: 'tabler-heart-rate-monitor' },
    to: 'dashboard',
  },
  { heading: 'Система' },
  {
    title: 'Партнеры',
    icon: { icon: 'tabler-heart-handshake' },
    to: 'control-account-partners',
    action: 'PartnerRead',
    subject: 'Partner',
  },
  { heading: 'Площадки' },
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
]
