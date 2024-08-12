export enum MessageStatus {
  WAITING = 'WAITING',
  SENT = 'SENT',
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
  reviewUrl: string
  reviews: {
    text: string | null
    rating: number
    sentDate: Date
    productLink: string
  }[]
}

export enum MessageTransport {
  WHATSAPP = 'whatsapp',
}
