export enum MessageStatus {
  WAITING = 'WAITING',
  SENT = 'SENT',
  INBOUND = 'INBOUND',
}

export enum ShopOrderStatus {
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  ACCEPTED_BY_MERCHANT = 'ACCEPTED_BY_MERCHANT',
  APPROVED_BY_BANK = 'APPROVED_BY_BANK',
  ORDERS_DISPATCH = 'ORDERS_DISPATCH'
}

export interface IKaspiReviewOrder {
  id: number
  text: string
  status: MessageStatus
  sentDate: Date
  code: string
  customerName: string
  customerLastName: string
  customerCellPhone: string
  transport: MessageTransport
  orderStatus: ShopOrderStatus
  reviews: {
    text: string | null
    rating: number
    sentDate: Date
    productLink: string
  }[]
  isShow: boolean
  messages: {
    id: number
    text: string
    sentDate: Date
    status: MessageStatus
  }[]
  isPostomat: boolean
}

export enum MessageTransport {
  WHATSAPP = 'whatsapp',
}
