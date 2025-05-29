import { TABLE_MODULE } from '@/shared/table/consts'
import type { RequestResult } from '@/shared/request'
import senderRequest from '@/shared/request'
import { IUser, IUserPermission } from './user'

const { sendPost } = senderRequest()

export function getLocalStorageArrayJSON(item: string) {
  const local = localStorage.getItem(item)

  return local ? JSON.parse(local) : []
}

export function logout() {
  localStorage.removeItem('userData')
  localStorage.removeItem('userAbilities')
  localStorage.removeItem('multipleAccounts')
  clearAllTableModuleParams()
}

export function clearAllTableModuleParams() {
  const tableModules = Object.keys(TABLE_MODULE)

  tableModules.forEach((module) => {
    localStorage.removeItem(`${module}_TABLE_PARAMS`)
  })
}

export function saveLoginData(user: any, permission: any) {
  localStorage.setItem('userData', JSON.stringify(user))
  localStorage.setItem('userAbilities', JSON.stringify(permission))
}

export function addMultipleAccount() {
  const localCurrentProfile = localStorage.getItem('userData')
  const currentProfile = localCurrentProfile
    ? JSON.parse(localCurrentProfile)
    : null

  if (currentProfile) {
    const localAccounts = localStorage.getItem('multipleAccounts')
    const accounts = localAccounts ? JSON.parse(localAccounts) : []

    const findAccount = accounts.findIndex(
      (account: any) => account.userId === currentProfile.id,
    )
    if (findAccount === -1) {
      accounts.push({
        userId: currentProfile.id,
        name: currentProfile.name,
        role: currentProfile.role,
        position: currentProfile.position,
        avatar: currentProfile.avatar,
        partnerId: currentProfile.partnerId,
        company: currentProfile.companyName,
      })

      localStorage.setItem('multipleAccounts', JSON.stringify(accounts))
    }
  }
}

export const multipleLogin = async (userId: number) => {
  const { requestStatus, data } = <RequestResult>(
    await sendPost('control/user/multiple-login', {
      userId,
    })
  )

  clearAllTableModuleParams()
  if (requestStatus) {
    const { user } = data

    addMultipleAccount()
    saveLoginData(user, user.permissions)
    setTimeout(() => {
      window.location.href = '/dashboard'
    }, 1000)
  }
}

export const isPartner = (user: IUser): boolean => {
  const hasPartnerReadPermission = user.permissions.findIndex(
    (permission: IUserPermission) => permission.action === 'PartnerRead', //such action may have only managers,admin and superadmins
  )

  return hasPartnerReadPermission === -1 ? true : false
}
