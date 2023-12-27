import axios from 'axios'
import { logout } from '@/plugins/auth/service'
import { API_URL } from '@/plugins/consts'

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

    originalConfig!.headers = { ...originalConfig!.headers }

    let errorCode = null

    if (response && response.status === 401) {
      const retryOriginalRequest = new Promise(resolve => {
        addSubscriber(() => {
          resolve(axios(originalConfig))
        })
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

    if (!response) {
      if (!navigator.onLine)
        errorCode = 'ERR_NETWORK'
      else if (error.request === undefined)
        errorCode = 'CANCEL_REQUEST'
      else
        errorCode = 'ERR_SERVER_NOT_RESPONDING'
    }
    else if (response.status === 500) {
      errorCode = 'ERR_INTERNAL_SERVER_ERROR'
    }
    else if (response.status === 400) {
      if (response?.data?.message)
        errorCode = response.data.message

      else
        errorCode = 'ERR_BAD_REQUEST'
    }
    else if (response.status === 403) {
      errorCode = 'ERR_PERMISSION_DENIED'
    }
    else if (response.status === 404) {
      errorCode = 'ERR_NOT_FOUND'
    }

    return Promise.reject(errorCode)
  },
)

export default axiosIns
