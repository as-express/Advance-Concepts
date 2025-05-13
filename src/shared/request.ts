import qs from 'qs'
import Swal from 'sweetalert2'
import axios from '@/shared/axios'
import successCodes from '@/shared/requestCodes/success.json'
import errorCodes from '@/shared/requestCodes/errors.json'
import { logout } from '@/shared/auth/service'
import { API_URL_OMARKET } from '@/shared/consts'
import { LEADERS_REVIEWS_URL } from '@/shared/consts'

export interface RequestResult {
  requestStatus: boolean
  data: any
}

export default function senderRequest() {
  const forcedLogout = (requestCode: string) => {
    const redirectUrl = {
      ERR_AUTH_TOKEN_NOT_FOUND: '/auth-expired',
      ERR_AUTH_INCORRECT_REFRESH_TOKEN: '/auth-expired',
      ERR_AUTH_MULTIPLE: '/auth-multiple',
    }

    logout()

    // @ts-expect-error
    window.location.href = redirectUrl[requestCode]
  }

  const requestHandleMessage = (type: string, requestCode: string) => {
    console.log(requestCode)
    if (requestCode === 'ERR_PERMISSION_DENIED')
      return (window.location.href = '/not-access')

    if (requestCode.includes('ERR_AUTH')) return forcedLogout(requestCode)

    // @ts-expect-error
    const message =
      type === 'OK' ? successCodes[requestCode] : errorCodes[requestCode]

    if (!message) {
      if (type === 'ERROR') {
        Swal.fire({
          target: '.v-application',
          title: 'Что-то пошло не так',
          text: 'Обратитесь к менеджеру',
          icon: 'error',
        })
        return
      }

      return
    }
    let messagePosition = 'center'
    if (message.toast) messagePosition = 'top-right'

    const messageInfo = {
      target: '.v-application',
      position: message?.position ? message.position : messagePosition,
      ...message,
    }

    if (message.toast) {
      messageInfo.timer = 3200
      messageInfo.showConfirmButton = false
    }

    Swal.fire(messageInfo)
  }

  const sendGet = (
    api: string,
    payload: any,
    microservice = 'default',
    signal: AbortSignal | undefined = undefined,
  ) =>
    new Promise((resolve) => {
      const url =
        microservice === 'default' ? api : `${LEADERS_REVIEWS_URL}/${api}`

      axios
        .get(url, {
          params: payload,
          signal: signal,
          paramsSerializer(params: string) {
            return qs.stringify(params, { arrayFormat: 'brackets' })
          },
        })
        .then((response) => {
          requestHandleMessage('OK', response.data.message)
          resolve({
            requestStatus: true,
            data: response.data?.data,
          })
        })
        .catch((errorCode) => {
          if (errorCode === 'CANCEL_REQUEST') {
            console.log('Запрос отменен пользователем')
            resolve({ requestStatus: false, data: null })
            return
          }

          requestHandleMessage('ERROR', errorCode)
          resolve({
            requestStatus: false,
            errorCode,
          })
        })
    })

  const sendPost = (api: string, payload: any, microservice = 'default') =>
    new Promise((resolve) => {
      const url = microservice === 'default' ? api : `${API_URL_OMARKET}/${api}`

      axios
        .post(url, payload)
        .then((response) => {
          requestHandleMessage('OK', response.data.message)
          resolve({
            requestStatus: true,
            data: response.data?.data,
          })
        })
        .catch((errorCode) => {
          console.log(errorCode)
          requestHandleMessage('ERROR', errorCode)
          resolve({
            requestStatus: false,
            errorCode,
          })
        })
    })

  const sendDelete = (api: string, payload: any, microservice = 'default') =>
    new Promise((resolve) => {
      const url = microservice === 'default' ? api : `${API_URL_OMARKET}/${api}`

      axios
        .delete(url, { data: payload })
        .then((response) => {
          requestHandleMessage('OK', response.data.message)
          resolve({
            requestStatus: true,
            data: response.data?.data,
          })
        })
        .catch((errorCode) => {
          console.log(errorCode)
          requestHandleMessage('ERROR', errorCode)
          resolve({
            requestStatus: false,
            errorCode,
          })
        })
    })

  const sendPostFormData = (api: string, payload: any) =>
    new Promise((resolve) => {
      axios
        .post(api, payload, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
        .then((response) => {
          requestHandleMessage('OK', response.data.message)
          resolve({
            requestStatus: true,
            data: response.data,
          })
        })
        .catch((errorCode) => {
          requestHandleMessage('ERROR', errorCode)
          resolve({
            requestStatus: false,
            errorCode,
          })
        })
    })

  return {
    sendGet,
    sendPost,
    sendPostFormData,
    sendDelete,
  }
}
