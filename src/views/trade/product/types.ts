export interface ProductVisibleElements {
  preOrder: boolean
  provPrice: boolean
  maxPrice: boolean
  margin: boolean
  leftover: boolean
  pickups: boolean
  step: boolean
  rrc: boolean
}

export const initProductVisibleElements = {
  preOrder: true,
  provPrice: true,
  margin: true,
  maxPrice: true,
  leftover: true,
  pickups: true,
  rrc: true,
  step: true,
}

export interface DetourInfoPayload {
  productId: string
  cityId: string
  cityName: string
}
