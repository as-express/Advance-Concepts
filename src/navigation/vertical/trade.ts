export default [
  { heading: 'Торговля' },
  {
    title: 'Магазины KASPI',
    icon: { icon: 'tabler-building-store' },
    to: { name: 'trade-shop-type', params: { type: 'kaspi' } },
    subject: 'KaspiShop',
    action: 'KaspiShopForm',
  },
  {
    title: 'Товары KASPI',
    icon: { icon: 'tabler-package' },
    to: 'trade-product',
    subject: 'KaspiShop',
    action: 'KaspiShopProductForm',
  },
]
