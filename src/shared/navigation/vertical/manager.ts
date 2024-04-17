export default [
  {
    label: 'Рабочий стол',
    title: 'dashboard',
    icon: { icon: 'tabler-heart-rate-monitor' },
    to: 'dashboard',
  },
  { heading: 'Система' },
  {
    title: 'nav.partners',
    label: 'Партнеры',
    icon: { icon: 'tabler-heart-handshake' },
    to: 'control-account-partners',
    action: 'PartnerRead',
    subject: 'Partner',
  },
  { heading: 'Площадки' },
  {
    title: "nav.promotion",
    label: 'Акции',
    icon: { icon: 'tabler-message' },
    to: 'control-marketplace-promo',
    subject: 'Marketplace',
    action: 'MarketplacePromoForm',
  },
  {
    title: "nav.commissions-kaspi",
    label: 'Комиссии KASPI',
    icon: { icon: 'tabler-message-2-check' },
    to: 'control-marketplace-kaspi-category-commission',
    subject: 'Marketplace',
    action: 'MarketplaceKaspiCategoryCommissionForm',
  },
]
