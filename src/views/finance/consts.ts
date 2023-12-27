export interface FinanceItemDto {
  id: number
  name: string
  sum: number
  icon: string
  color: string
  balance: number
}

export interface TransactionInfo {
  type: string
  fromItem: FinanceItemDto
  toItem: FinanceItemDto
  fromGroup: string
  toGroup: string
  walletId: number
}
