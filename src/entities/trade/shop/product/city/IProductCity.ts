import type IPoint from '@/entities/trade/shop/product/city/IPoint'

export default interface IProductCity {
  id: number
  cityName: string
  cityId: string
  pos: number
  provPrice: number
  price: number
  minPrice: number
  maxPrice: number
  preOrder: number
  step: number
  isDownPrice: boolean
  isUpPrice: boolean
  newPrice: number
  firstPrice: number
  quantity: number
  points: IPoint[]
}
