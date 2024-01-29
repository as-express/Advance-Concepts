export default interface IShopCIty {
  id: number
  shopId: number
  cityId: string
  monitorCityId: null | string
  status: 'ACTIVE' | 'INACTIVE' // Add more statuses if necessary
  isActive: boolean
  cityName: string
}
