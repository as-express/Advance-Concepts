export default interface IShop {
  id: number
  name: string
  uniqueId: string
  isBotUp: boolean
  isBotDown: boolean
  botStep: number
  isUseXml: boolean
  discountCommission: number
  intercityDeliveryPrice: number
  minusPercentMargin: number
  isUseMarginDelivery: boolean
  isOrdersFunctionOn: boolean
  isKaspiReviewsOn: boolean
  isSendPreorder: boolean
  botStartTime: string | null
  botEndTime: string | null
  externalXmlLink?: string
  controlQuantityMode?: 'CITY' | 'POINT' 
}
