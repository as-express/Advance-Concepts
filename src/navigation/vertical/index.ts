import type { VerticalNavItems } from '@/@layouts/types'
import { getUserData } from '@/router/utils'
import admin from '@/navigation/vertical/admin'
import partner from '@/navigation/vertical/partner'
import manager from '@/navigation/vertical/manager'

// const userData = getUserData()
// const menu = userData?.role === 'SUPERADMIN' || userData?.role === 'ADMIN' ? admin : partner
//
// console.log('INIT MENU', userData)

export const getVerticalMenu = () => {
  const userData = getUserData()
  let menu = partner
  if (userData?.role === 'SUPERADMIN' || userData?.role === 'ADMIN')
    menu = admin

  if (userData?.role === 'MANAGER')
    menu = manager

  return menu as VerticalNavItems
}

// export default menu as VerticalNavItems
