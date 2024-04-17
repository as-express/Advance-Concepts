import { io } from 'socket.io-client'
import { DOMAIN_URL } from '@/shared/consts'

export const useSocketIO = () => {
  const socket = io(DOMAIN_URL)

  return { socket }
}
