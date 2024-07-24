export const SOCKET_EVENTS = {
  UPDATE_ADS: 'UPDATE_ADS',
  UPDATE_KASPI_BOT_STATE: 'UPDATE_KASPI_BOT_STATE',
}

console.log(import.meta.env.VITE_API_URL)

export const CDN_URL = import.meta.env.VITE_CDN_URL || 'https://storage.yandexcloud.net/cdn.demetra.work/'

export const DOMAIN_URL = import.meta.env.VITE_DOMAIN_URL || 'https://demetra.systems'
export const API_URL = import.meta.env.VITE_API_URL || 'https://demetra.systems/api'

export const API_URL_OMARKET = import.meta.env.VITE_API_URL_OMARKET || 'https://omarket.demetra.systems'

export const LEADERS_REVIEWS_URL = import.meta.env.VITE_LEADERS_URL || 'https://leaders.kz'
