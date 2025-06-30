import { ref } from 'vue'
import { defineStore } from 'pinia'

import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'

import type ITradeShopProduct from '@/entities/trade/shop/product/city/ITradeShopProduct'
import type IProductCity from '@/entities/trade/shop/product/city/IProductCity'
import type IShopCIty from '@/entities/trade/shop/city/IShopCity'
import type IShop from '@/entities/trade/shop/IShop'
import { HalykPaymentType } from '../halyk'
import { IShopOfferPlan } from '../shop/shop'

export const useTradeProductStore = defineStore('tradeProductStore', () => {
  const { sendPost, sendGet } = senderRequest()

  const shops = ref<IShop[]>([])
  const selectedShop = ref<IShop>()
  const products = ref<ITradeShopProduct[]>([])
  const shopCities = ref<IShopCIty[]>([])
  const isProductDetourDialogOpen = ref(false)
  const selectedProductIds = ref<string[]>([])
  const restProducts = ref<ITradeShopProduct[]>([])
  const isHalykProductDetourDialogOpen = ref(false)
  const offerPlan = ref<IShopOfferPlan | null>(null) // in case of refactoring move to new store like kaspi-analytics store

  const detourInfoPayload = ref<any>({
    shopId: null,
    productId: '',
    cityId: '',
    cityName: '',
  })

  const halykDetourInfoPayload = ref<any>({
    shopId: null,
    productId: '',
    cityId: '',
    cityName: '',
  })

  // SHOPS
  const getShopOfferPlan = async (shopId: number) => {
    const { requestStatus, data } = <RequestResult>(
      await sendGet('product-analytics/offer-plan/get-list', { id: shopId })
    )

    if (requestStatus) offerPlan.value = data.entity
  }

  const setSelectedShop = (shop: IShop) => (selectedShop.value = shop)

  const setShops = (listShops: IShop[]) => (shops.value = listShops)

  const fetchShopCities = async (shopId: string | number) => {
    const { requestStatus, data } = <RequestResult>(
      await sendGet('shop/city/get-list', { id: shopId })
    )

    if (requestStatus) shopCities.value = data.list
  }

  const halykFetchShopCities = async (shopId: string | number) => {
    const { requestStatus, data } = <RequestResult>(
      await sendGet('halyk/shop/city/get-list', { id: shopId })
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

  const deleteProductByIndex = (index: number) => {
    if (index !== -1) products.value.splice(index, 1)
  }

  // PRODUCTS
  const setProducts = (listProducts: ITradeShopProduct[]) =>  
    (products.value = listProducts)

  const getProducts = () => products.value

  const updateProduct = (product: ITradeShopProduct) => {
    for (let i = 0; i < products.value.length; i++)
      if (products.value[i].id === product.id)
        products.value[i] = { ...products.value[i], ...product }
  }

  // PRODUCT CITY
  const updateProductCity = (productId: number, productCity: IProductCity) => {
    const i = products.value.findIndex((el) => el.id === productId)
    if (i === -1) return
    const j = products.value[i].cities.findIndex(
      (el) => el.id === productCity.id,
    )
    if (j === -1) return
    products.value[i].cities[j] = productCity
  }

  const setFromNewProductCity = (
    productId: number,
    productCity: IProductCity,
    newProductCity: IProductCity,
  ) => {
    const i = products.value.findIndex((el) => el.id === productId)
    if (i === -1) return
    const j = products.value[i].cities.findIndex(
      (el) => el.cityId === productCity.cityId,
    )
    if (j === -1) return
    products.value[i].cities[j] = productCity
    for (const [key, value] of Object.entries(newProductCity))
      products.value[i].cities[j][key] = value
  }

  const updateAllCityKey = (
    productId: number,
    key: string,
    value: string | boolean,
  ) => {
    const i = products.value.findIndex((el) => el.id === productId)
    if (i === -1) return
    for (let j = 0; j < products.value[i].cities.length; j++) {
      products.value[i].cities[j][key] = value
    }
  }

  const updateAllCityPoints = (productId: number, isAvailable: boolean) => {
    const i = products.value.findIndex((el) => el.id === productId)
    if (i === -1) return
    for (let j = 0; j < products.value[i].cities.length; j++) {
      for (let c = 0; c < products.value[i].cities[j].points.length; c++) {
        products.value[i].cities[j].points[c].isAvailable = isAvailable
      }
    }
  }
  const updateAllRestCityKey = (
    productId: number,
    key: string,
    value: string | boolean,
  ) => {
    const i = restProducts.value.findIndex((el) => el.id === productId)
    if (i === -1) return
    for (let j = 0; j < restProducts.value[i].cities.length; j++) {
      restProducts.value[i].cities[j][key] = value
    }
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
      (product) =>
        product.productId === productId &&
        product.shopId !== selectedShop.value?.id,
    )
  }

  // REST PRODUCT CITY
  const updateRestProductCity = (
    productId: number,
    productCity: IProductCity,
  ) => {
    for (let i = 0; i < restProducts.value.length; i++) {
      if (restProducts.value[i].id === productId) {
        for (let j = 0; j < products.value[i].cities.length; j++) {
          if (restProducts.value[i].cities[j].id === productCity.id)
            restProducts.value[i].cities[j] = productCity
        }
      }
    }
  }

  const setFromNewRestProductCity = (
    productId: number,
    productCity: IProductCity,
    newProductCity: IProductCity,
  ) => {
    const i = restProducts.value.findIndex((el) => el.id === productId)
    if (i === -1) return
    const j = restProducts.value[i].cities.findIndex(
      (el) => el.cityId === productCity.cityId,
    )
    if (j === -1) return
    restProducts.value[i].cities[j] = productCity
    for (const [key, value] of Object.entries(newProductCity))
      restProducts.value[i].cities[j][key] = value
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

  const halykOpenDetourInfo = (
    shopId: number,
    productId: string,
    cityId: string,
    cityName: string,
  ) => {
    halykDetourInfoPayload.value = {
      shopId,
      productId,
      cityId,
      cityName,
    }
    isHalykProductDetourDialogOpen.value = true
  }

  const closeDetourInfo = () => (isProductDetourDialogOpen.value = false)
  const closeHalykDetourInfo = () =>
    (isHalykProductDetourDialogOpen.value = false)

  // HELPERS
  const filterBuyed = (cities: IShopCIty[]) => {
    if (!cities) return []

    const activeCities = shopCities.value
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

  const updateProductMonitoring = (
    productId: string,
    installmentOrLoadPeriod: number,
    paymentType: HalykPaymentType,
  ) => {
    const index = products.value.findIndex(
      (product) => product.productId === productId,
    )

    if (index === -1) return

    products.value[index].installmentOrLoanPeriod = installmentOrLoadPeriod
    products.value[index].paymentType = paymentType
  }

  return {
    products,

    selectedProductIds,

    shops,
    shopById,
    shopCities,
    selectedShop,
    detourInfoPayload,
    halykDetourInfoPayload,

    isProductDetourDialogOpen,
    isHalykProductDetourDialogOpen,

    setShops,
    setSelectedShop,

    setProducts,
    getProducts,
    updateProduct,
    updateProductCity,
    updateAllCityKey,
    updateAllCityPoints,
    setFromNewProductCity,

    setSelectedProducts,
    addSelectedProduct,
    deleteSelectedProduct,
    deleteProductByIndex,

    fetchShopCities,
    halykFetchShopCities,
    openDetourInfo,
    halykOpenDetourInfo,
    closeDetourInfo,
    closeHalykDetourInfo,

    updateRestProductCity,
    setFromNewRestProductCity,
    updateRestProduct,
    updateAllRestCityKey,
    setRestProducts,
    getRestProducts,
    updateProductMonitoring,

    filterBuyed,
    resolveOfferStatus,
    getShopOfferPlan,
    offerPlan
  }
})
