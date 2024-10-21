import beauty from '@/assets/images/analytics/beauty__2_-removebg-preview.png'
import phone from '@/assets/images/analytics/phone-removebg-preview.png'
import top from '@/assets/images/analytics/top-removebg-preview.png'
import lock from '@/assets/images/analytics/lock-removebg-preview.png'

export const PRODUCT_TOGGLE_VALUE = [
  {
    label: 'Остатки',
    value: 'leftover',
  },
  {
    label: 'Предзаказ',
    value: 'preOrder',
  },
  {
    label: 'Опт.цена',
    value: 'provPrice',
  },
  {
    label: 'Маржа',
    value: 'margin',
  },
  {
    label: 'Макс.цена',
    value: 'maxPrice',
  },
  {
    label: 'Точки продаж',
    value: 'pickups',
  },
  {
    label: 'РРЦ',
    value: 'rrc',
  },
  {
    label: 'Шаг',
    value: 'step',
  },
]


export const TOP_CATEGORIES = [ 
  {
    title: 'Товары месяца',
    value: 'top-products-of-month',
    icon:  top   
  },
  {
    title: 'Открытые категории',
    value: 'top-open-categories',
    icon:  lock   
  },
  {
    title: 'Телефоны и гаджеты',
    value: 'top-phones-and-gandgets',
    icon:  phone  
  },
  {
    title: 'Красота и здоровье',
    value: 'top-beauty-and-health',
    icon:  beauty 
  }
]