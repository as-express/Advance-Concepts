import { ref } from 'vue'
import { defineStore } from 'pinia'

import type { RequestResult } from '@/plugins/request'
import senderRequest from '@/plugins/request'

import type ITradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import type IShopCIty from '@/entities/trade/shop/city/IShopCity'
import type IShop from '@/entities/trade/shop/IShop'

export const useTradeProductStore = defineStore('tradeProductStore', () => {
  const { sendPost, sendGet } = senderRequest()

  const shops = ref<IShop[]>([])
  const selectedShop = ref<IShop>()
  const products = ref<ITradeShopProduct[]>([])
  const shopCities = ref<IShopCIty[]>([])
  const isProductDetourDialogOpen = ref(false)
  const selectedProductIds = ref<string[]>([])
  const restProducts = ref<ITradeShopProduct[]>([])

  const detourInfoPayload = ref<any>({
    shopId: null,
    productId: '',
    cityId: '',
    cityName: '',
  })

  // SHOPS
  const setSelectedShop = (shop: IShop) => (selectedShop.value = shop)

  const setShops = (listShops: IShop[]) => (shops.value = listShops)

  const fetchShopCities = async (shopId: string | number) => {
    const { requestStatus, data } = <RequestResult>(
      await sendGet('shop/city/get-list', { id: shopId })
    )

    if (requestStatus) shopCities.value = data.list
  }

  const shopById = (id: number) => shops.value.find((shop) => shop.id === id)

  // SELECTED-PRODUCTS
  const setSelectedProducts = (productIds: string[]) =>
    (selectedProductIds.value = productIds)

  const addSelectedProduct = (productId: string) =>
    selectedProductIds.value.push(productId)

  const deleteSelectedProduct = (productId: string) => {
    const index = selectedProductIds.value.indexOf(productId)

    if (index !== -1) selectedProductIds.value.splice(index, 1)
  }

  // PRODUCTS
  const setProducts = (listProducts: ITradeShopProduct[]) =>
    (products.value = listProducts)

  const updateProduct = (product: ITradeShopProduct) => {
    for (let i = 0; i < products.value.length; i++)
      if (products.value[i].id === product.id)
        products.value[i] = { ...product }
  }

  // PRODUCT CITY
  const updateProductCity = (productId: number, productCity: IProductCity) => {
    for (let i = 0; i < products.value.length; i++)
      if (products.value[i].id === productId)
        for (let j = 0; j < products.value[i].cities.length; j++)
          if (products.value[i].cities[j].id === productCity.id)
            products.value[i].cities[j] = productCity
  }

  // REST PRODUCTS
  const setRestProducts = (listProducts: ITradeShopProduct[]) =>
    (restProducts.value = listProducts)

  const updateRestProduct = (product: ITradeShopProduct) => {
    for (let i = 0; i < restProducts.value.length; i++)
      if (restProducts.value[i].id === product.id)
        restProducts.value[i] = { ...product }
  }

  const getRestProducts = (productId: string) => {
    return restProducts.value.filter(
      product => product.productId === productId && product.shopId !== selectedShop.value?.id,
    )
  }

  // REST PRODUCT CITY
  const updateRestProductCity = (
    productId: number,
    productCity: IProductCity,
  ) => {
    for (let i = 0; i < restProducts.value.length; i++)
      if (restProducts.value[i].id === productId)
        for (let j = 0; j < products.value[i].cities.length; j++)
          if (restProducts.value[i].cities[j].id === productCity.id)
            restProducts.value[i].cities[j] = productCity
  }

  const openDetourInfo = (
    shopId: number,
    productId: string,
    cityId: string,
    cityName: string,
  ) => {
    detourInfoPayload.value = {
      shopId,
      productId,
      cityId,
      cityName,
    }
    isProductDetourDialogOpen.value = true
  }

  const closeDetourInfo = () => (isProductDetourDialogOpen.value = false)

  // HELPERS
  const filterBuyed = (cities) => {
    if (!cities) return []

    const activeCities = store.shopCities
      .filter((city: { status: string }) => city && city.status === 'ACTIVE')
      .map((city: { cityId: string }) => city.cityId)

    return cities.filter((city: { cityId: string }) =>
      activeCities.includes(city.cityId),
    )
  }

  const resolveOfferStatus = (status: boolean) => {
    if (status) return { text: 'На продаже', color: 'success' }

    return { text: 'Архив', color: 'secondary' }
  }

  return {
    products,

    selectedProductIds,

    shops,
    shopById,
    shopCities,
    selectedShop,
    detourInfoPayload,

    isProductDetourDialogOpen,

    setShops,
    setSelectedShop,

    setProducts,
    updateProduct,
    updateProductCity,

    setSelectedProducts,
    addSelectedProduct,
    deleteSelectedProduct,

    fetchShopCities,
    openDetourInfo,
    closeDetourInfo,

    updateRestProductCity,
    updateRestProduct,
    setRestProducts,
    getRestProducts,

    filterBuyed,
    resolveOfferStatus,
  }
})
