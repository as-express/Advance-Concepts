export const resolvePosition = (pos: number) => {
  if (pos === 1)
    return 'success'
  if (pos === 2)
    return 'info'
  if (pos === 3)
    return 'warning'

  if (pos > 3 && pos !== 0)
    return 'error'

  return 'secondary'
}

export const checkReachedMinPrice = (price: number, minPrice: number) => {
  return price === minPrice && minPrice > 0
}

// export const resolveStatus = (offerStatus: boolean) => {
//   if (offerStatus)
//     return { text: 'На продаже', color: 'success' }
//
//   return { text: 'Снят с продажи', color: 'error' }
// }

export const modifyCommission = (currentCommission: number, discountCommission: number) => {
  if (!currentCommission)
    return 0

  return currentCommission - discountCommission
}

export const resolvePublishType = (type: string) => {
  if (type === 'LEFTOVER')
    return { text: 'Выгрузка', color: 'warning' }

  return { text: 'Ручной', color: 'info' }
}

export const modifyDeliveryPrice = (deliveryPrice: number, customDeliveryPrice: number) => {
  return customDeliveryPrice || deliveryPrice
}
