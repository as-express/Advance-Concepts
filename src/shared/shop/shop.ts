export interface IOfferCategory {
  id: number
  name: string
  rusName: string
  createdDate: Date
}

export interface IProductAnalytics {
  id: string
  name: string
  main: boolean
  brandId: number
  categoryId: number
  thumbnailUrl: string
  rating: number
  reviewCount: number
  weight: number
  syncAnalyticsDate: Date
  ratingCount: number
  price: number
  sellerCount: number
  orderCount: number
  turnover: number
  analyticsNotFound: boolean
  updated: Date
}

export interface IShopOffer {
  id: number
  productId: string
  offerCategoryId: number
  offerPlanId: number
  isAdded: boolean
  createdDate: Date
  updatedDate: Date
  product: IProductAnalytics
  offerCategory: IOfferCategory
}

export interface IShopOfferPlan {
  id: number
  startDate: string
  endDate: string
  isSeen: boolean
  rating: number
  comment: string
  shopId: number
  createdDate: Date
  offers: IShopOffer[]
}
