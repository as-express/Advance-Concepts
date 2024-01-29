export default interface IShop {
  id: number
  name: string
  uniqueId: string
  isBotUp: boolean
  isBotDown: boolean
  botStep: number
  isUseXml: boolean
  discountCommission: number
  minusPercentMargin: number
  isUseMarginDelivery: boolean
}
