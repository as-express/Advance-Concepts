import { ref } from 'vue'
import { defineStore } from 'pinia'

import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'

import type ITradeShopProductCity from '@/entities/trade/shop/product/city/ITradeShopProductCity'
import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import type IShopCIty from '@/entities/trade/shop/city/IShopCity'
import type IShop from '@/entities/trade/shop/IShop'

export const useTradeProductStore = defineStore('tradeProductStore', () => {
  const { sendPost, sendGet } = senderRequest()

  const shops = ref<IShop[]>([])
  const selectedShop = ref<IShop>()
  const products = ref<ITradeShopProductCity[]>([])
  const shopCities = ref<IShopCIty[]>([])
  const isProductDetourDialogOpen = ref(false)

  const detourInfoPayload = ref<any>({
    shopId: null,
    productId: '',
    cityId: '',
    cityName: '',
  })

  const setSelectedShop = (shop: IShop) => selectedShop.value = shop

  const setShops = (listShops: IShop[]) => (shops.value = listShops)

  const setProducts = (listProducts: ITradeShopProductCity[]) => (products.value = listProducts)

  const updateProduct = (product: ITradeShopProductCity) => {
    for (let i = 0; i < products.value.length; i++)
      if (products.value[i].id === product.id)
        products.value[i] = { ...product }
  }

  const updateProductCity = (productId: number, productCity: IProductCity) => {
    for (let i = 0; i < products.value.length; i++)
      if (products.value[i].id === productId)
        for (let j = 0; j < products.value[i].cities.length; j++)
          if (products.value[i].cities[j].id === productCity.id)
            products.value[i].cities[j] = productCity
  }

  const updatePointIsAvailableChange = (
    productId: number,
    productCityId: number,
    pointId: number,
    value: boolean,
  ) => {
    for (let i = 0; i < products.value.length; i++)
      if (products.value[i].id === productId)
        for (let j = 0; j < products.value[i].cities.length; j++)
          if (products.value[i].cities[j].id === productCityId)
            for (let k = 0; k < products.value[i].cities[j].points.length; k++)
              if (products.value[i].cities[j].points[k].id === pointId)
                products.value[i].cities[j].points[k].isAvailable = value
  }

  const fetchShopCities = async (shopId: string | number) => {
    const { requestStatus, data } = <RequestResult>(
      await sendGet('shop/city/get-list', { id: shopId })
    )

    if (requestStatus) shopCities.value = data.list
  }

  const openDetourInfo = (
    shopId: string,
    productId: string,
    cityId: string,
    cityName: string
  ) => {
    detourInfoPayload.value = {
      shopId,
      productId,
      cityId,
      cityName,
    }
    isProductDetourDialogOpen.value = true
  }

  const closeDetourInfo = (isProductDetourDialogOpen.value = false)

  return {
    shops,
    products,
    shopCities,
    selectedShop,
    detourInfoPayload,
    isProductDetourDialogOpen,

    setShops,

    setProducts,
    setSelectedShop,
    updateProduct,
    updateProductCity,
    updatePointIsAvailableChange,

    fetchShopCities,
    openDetourInfo,
    closeDetourInfo,
  }
})
