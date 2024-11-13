import { TABLE_MODULE } from '@/shared/table/consts'

export interface ITableParams {
  search: string | null
  filter: any // You may want to specify the type for filter
  pagination: {
    perPage: number
    currentPage: number
  }
  sort: {
    sortBy: string
    isSortDesc: boolean
  }
  range?: any // You may want to specify the type for range
  shopId?: number | null
}

export function getTableParams(moduleName: string, filter = {}, range = null) {
  const params: ITableParams = {
    search: null,
    filter,
    pagination: {
      perPage: 10,
      currentPage: 1,
    },
    sort: {
      sortBy: 'id',
      isSortDesc: true,
    },
    shopId: null,
  }

  if (range) params.range = range

  if (
    moduleName === TABLE_MODULE.SHOP_PRODUCT ||
    moduleName === TABLE_MODULE.HALYK_SHOP_PRODUCT
  )
    params.shopId = -1

  const savedTableParams = localStorage.getItem(`${moduleName}_TABLE_PARAMS`)

  return savedTableParams ? JSON.parse(savedTableParams) : params
}

export function saveTableParams(moduleName: string, params: unknown) {
  localStorage.setItem(`${moduleName}_TABLE_PARAMS`, JSON.stringify(params))
}

export function getModuleVisibleElements(
  moduleName: string,
  initParams: unknown,
) {
  const savedModuleVisibleElements = localStorage.getItem(
    `${moduleName}_MODULE_VISIBLE_ELEMENTS`,
  )

  return savedModuleVisibleElements
    ? JSON.parse(savedModuleVisibleElements)
    : initParams
}
export function saveModuleVisibleElements(moduleName: string, params: unknown) {
  localStorage.setItem(
    `${moduleName}_MODULE_VISIBLE_ELEMENTS`,
    JSON.stringify(params),
  )
}

export function getPaginationData(
  count: number,
  currentPage: number,
  perPage: number,
  totalRows: number,
) {
  const firstIndex = count ? (currentPage - 1) * perPage + 1 : 0
  let lastIndex = count + (currentPage - 1) * perPage
  if (lastIndex > totalRows) lastIndex = totalRows

  return `${firstIndex} по ${lastIndex} из ${totalRows} шт.`
}
