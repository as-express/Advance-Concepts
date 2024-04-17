export default [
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
]
