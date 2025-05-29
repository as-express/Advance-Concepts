export interface IUserPermission {
  id: number
  userId: number
  subject: string
  action: string
}

export interface IUser {
  id: number
  partnerId: number
  role: string
  name: string
  email: string
  phone: string
  avatar: string
  referralPercent: number
  created: string
  balance: number
  permissions: IUserPermission[]
  companyName: string
}
