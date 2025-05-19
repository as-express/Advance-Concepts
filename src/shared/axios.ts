import axios from 'axios'
import { logout } from '@/shared/auth/service'
import { API_URL } from '@/shared/consts'

const axiosIns = axios.create({
  baseURL: API_URL,
})

let isAlreadyFetchingAccessToken = false
let subscribers = <any>[]

const onAccessTokenFetched = (accessToken: string) => {
  subscribers = subscribers.filter((cb: any) => cb(accessToken))
}

const addSubscriber = (cb: any) => {
  subscribers.push(cb)
}

const getErrorCode = (error: any, response: any) => {
  let errorCode = ''
  if (!response) {
    if (!navigator.onLine) errorCode = 'ERR_NETWORK'
    else if (error.request === undefined) errorCode = 'CANCEL_REQUEST'
    else if (error?.message === 'canceled') errorCode = 'CANCEL_REQUEST'
    else errorCode = 'ERR_SERVER_NOT_RESPONDING'
  }
  else if (response.status === 500) errorCode = 'ERR_INTERNAL_SERVER_ERROR'
  else if (response.status === 400) {
    if (response?.data?.message) errorCode = response.data.message
    else errorCode = 'ERR_BAD_REQUEST'
  }
  else if (response.status === 403) errorCode = 'ERR_PERMISSION_DENIED'
  else if (response.status === 404) errorCode = 'ERR_NOT_FOUND'

  return errorCode
}

axiosIns.interceptors.request.use(config => {
  config.withCredentials = true

  return config
},
error => {
  return Promise.reject(error)
})

axiosIns.interceptors.response.use(
  response => response,
  async error => {
    const { config, response } = error
    const originalConfig = config
    const originalHeaders = config.headers

    originalConfig.headers = { ...originalHeaders }

    if (response && response.status === 401) {
      const retryOriginalRequest = new Promise(resolve => {
        addSubscriber(() => resolve(axios(originalConfig)))
      })

      if (!isAlreadyFetchingAccessToken) {
        isAlreadyFetchingAccessToken = true
        try {
          await axios.post('/api/auth/refresh', {})
          isAlreadyFetchingAccessToken = false
        }
        catch (err) {
          logout()
          window.location.href = '/auth-expired'
        }

        console.log('ПРОДОЛЖЕНИЕ')
        onAccessTokenFetched('mockToken')
      }

      return retryOriginalRequest
    }

    const errorCode = getErrorCode(error, response)
    return Promise.reject(errorCode)
  },
)

export default axiosIns
