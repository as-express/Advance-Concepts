export enum MessageStatus {
  WAITING = 'WAITING',
  SENT = 'SENT',
  INBOUND = 'INBOUND',
}

enum ShopOrderStatus {
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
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
  reviewUrl: string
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
}

export enum MessageTransport {
  WHATSAPP = 'whatsapp',
}
