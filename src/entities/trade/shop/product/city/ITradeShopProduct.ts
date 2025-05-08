import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import { HalykPaymentType } from '@/shared/halyk'

export default interface ITradeShopProduct {
  id: number
  shopId: number
  sku: string
  isOnSale: boolean
  isBotEnabled: boolean
  productId: string
  productName: string
  thumbnailUrl: string
  weight: number
  rating: number
  reviewCount: number
  categoryName: string
  commission: number
  commissionPromo: number
  brandName: string
  comment: null | string
  deliveryPrice: number
  cities: IProductCity[]
  isSendQueue: boolean
  detourTime: null | string
  isPromo: boolean
  currentCommission: number
  dampingLevel?: string
  isFavourite: boolean
  instructionText?: string
  installmentOrLoanPeriod: number
  paymentType: HalykPaymentType
  botStartTime: string | null
  botEndTime: string | null
}

export interface IHalykTradeShopProduct {
  id: number
  shopId: number
  sku: string
  isOnSale: boolean
  isBotEnabled: boolean
  productId: string
  productName: string
  thumbnailUrl: string
  weight: number
  rating: number
  reviewCount: number
  categoryName: string
  commission: {
    acquiring: number
    commissionInstallment3: number
    commissionInstallment6: number
    commissionInstallment12: number
    commissionInstallment18: number
    commissionInstallment24: number
    comissionCredit6: number
    comissionCredit12: number
    comissionCredit24: number
    deliveryPriceLocal: number
    deliveryPriceIntercity: number
  }
  brandName: string
  comment: null | string
  deliveryPrice: number
  cities: IProductCity[]
  isSendQueue: boolean
  detourTime: null | string
  isPromo: boolean
  dampingLevel?: string
  productCabinetId: string
  marketUrl: string
  installmentOrLoanPeriod: number
  paymentType: HalykPaymentType
}

export default interface IUpdateProduct {
  id: number
  botStartTime: string | null
  botEndTime: string | null
}
