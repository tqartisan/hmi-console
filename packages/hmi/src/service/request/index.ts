import type { AxiosResponse } from 'axios'
import type { RequestInstanceState } from './type'
import { createFlatRequest } from '@sa/axios'
import { BackendError } from '@/enum'
import { $t } from '@/locales'
import { useAppStore } from '@/store/modules/app'
import { useAuthStore } from '@/store/modules/auth'
import { translateCommonError } from '@/utils/common'
import { getServiceBaseURL } from '@/utils/service'
import { getAuthorization, handleExpiredRequest, showErrorMsg } from './shared'

const isHttpProxy = import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y'
const { baseURL } = getServiceBaseURL(import.meta.env, isHttpProxy)

export const request = createFlatRequest<App.Service.Response, RequestInstanceState>(
  {
    baseURL,
    timeout: 30000,
  },
  {
    async onRequest(config) {
      const Authorization = getAuthorization()
      Object.assign(config.headers, { Authorization })

      return config
    },
    isBackendSuccess(response) {
      // when the backend response code is "0000"(default), it means the request is success
      // to change this logic by yourself, you can modify the `VITE_SERVICE_SUCCESS_CODE` in `.env` file
      return String(response.data.code) === import.meta.env.VITE_SERVICE_SUCCESS_CODE
    },
    async onBackendFail(response, instance) {
      const authStore = useAuthStore()
      const responseCode = String(response.data.code)
      const responseReason = String(response.data.reason)

      function handleLogout() {
        authStore.resetStore()
      }

      function logoutAndCleanup() {
        handleLogout()
        window.removeEventListener('beforeunload', handleLogout)

        request.state.errMsgStack = request.state.errMsgStack.filter(msg => msg !== response.data.message)
      }

      // when the backend response code is in `logoutCodes`, it means the user will be logged out and redirected to login page
      const logoutCodes = import.meta.env.VITE_SERVICE_LOGOUT_CODES?.split(',') || []
      if (logoutCodes.includes(responseCode)) {
        handleLogout()
        return null
      }

      // when the backend response code is in `modalLogoutCodes`, it means the user will be logged out by displaying a modal
      const modalLogoutCodes = import.meta.env.VITE_SERVICE_MODAL_LOGOUT_CODES?.split(',') || []
      const modalLogoutReasons = import.meta.env.VITE_SERVICE_MODAL_LOGOUT_REASONS?.split(',') || []
      if (
        (modalLogoutCodes.includes(responseCode) || modalLogoutReasons.includes(responseReason)) &&
        !request.state.errMsgStack?.includes(response.data.message)
      ) {
        request.state.errMsgStack = [...(request.state.errMsgStack || []), response.data.message]

        // prevent the user from refreshing the page
        window.addEventListener('beforeunload', handleLogout)

        const message =
          responseReason in BackendError
            ? $t(`backendError.${BackendError[responseReason as keyof typeof BackendError]}`)
            : response.data.message
        window.$dialog?.error({
          title: $t('common.error'),
          content: message,
          positiveText: $t('common.confirm'),
          maskClosable: false,
          closeOnEsc: false,
          onPositiveClick() {
            logoutAndCleanup()
          },
          onClose() {
            logoutAndCleanup()
          },
        })

        return null
      }

      // when the backend response code is in `expiredTokenCodes`, it means the token is expired, and refresh token
      // the api `refreshToken` can not return error code in `expiredTokenCodes`, otherwise it will be a dead loop, should return `logoutCodes` or `modalLogoutCodes`
      const expiredTokenCodes = import.meta.env.VITE_SERVICE_EXPIRED_TOKEN_CODES?.split(',') || []
      const expiredTokenReasons = import.meta.env.VITE_SERVICE_EXPIRED_TOKEN_REASONS?.split(',') || []
      if (expiredTokenCodes.includes(responseCode) || expiredTokenReasons.includes(responseReason)) {
        const success = await handleExpiredRequest(request.state)
        if (success) {
          const Authorization = getAuthorization()
          Object.assign(response.config.headers, { Authorization })

          return instance.request(response.config) as Promise<AxiosResponse>
        }
      }

      return null
    },
    transformBackendResponse(response) {
      return response.data.metadata || response.data.data || {}
    },
    onError(error) {
      // when the request is fail, you can show error message

      const appStore = useAppStore()
      let message = error.response?.data?.message || error.message
      const backendErrorCode = String(error.response?.data?.code || '')
      const backendErrorReason = String(error.response?.data?.reason || '')
      if (backendErrorReason in BackendError) {
        message = $t(`backendError.${BackendError[backendErrorReason as keyof typeof BackendError]}`)
      } else if (appStore.locale === 'zh-CN') {
        message = translateCommonError(message)
      }

      // the error message is displayed in the modal
      const modalLogoutCodes = import.meta.env.VITE_SERVICE_MODAL_LOGOUT_CODES?.split(',') || []
      const modalLogoutReasons = import.meta.env.VITE_SERVICE_MODAL_LOGOUT_REASONS?.split(',') || []
      if (modalLogoutCodes.includes(backendErrorCode) || modalLogoutReasons.includes(backendErrorReason)) {
        return
      }

      // when the token is expired, refresh token and retry request, so no need to show error message
      const expiredTokenCodes = import.meta.env.VITE_SERVICE_EXPIRED_TOKEN_CODES?.split(',') || []
      const expiredTokenReasons = import.meta.env.VITE_SERVICE_EXPIRED_TOKEN_REASONS?.split(',') || []
      if (expiredTokenCodes.includes(backendErrorCode) || expiredTokenReasons.includes(backendErrorReason)) {
        return
      }

      if (!error.config?.headers?.isCustomTip) {
        showErrorMsg(request.state, message)
      }
    },
  }
)

export const htmlRequest = createFlatRequest<string, RequestInstanceState>({
  responseType: 'text',
  baseURL,
})
