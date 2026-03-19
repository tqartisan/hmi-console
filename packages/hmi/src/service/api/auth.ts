import { request } from '../request'

const DATA_API_PREFIX = '/api/data-rbac'

/**
 * Login
 *
 * @param organization Organization
 * @param username User name
 * @param password Password
 */
export function fetchLogin(organization: string, username: string, password: string) {
  return request<Api.Auth.LoginToken>({
    url: `${DATA_API_PREFIX}/login`,
    method: 'post',
    data: {
      organization,
      username,
      password,
    },
  })
}

/** Get user info */
export function fetchGetUserInfo() {
  return request<Api.Auth.UserInfo>({ url: `${DATA_API_PREFIX}/userinfo` })
}

/**
 * Refresh token
 *
 * @param refreshToken Refresh token
 */
export function fetchRefreshToken(refreshToken: string) {
  return request<Api.Auth.LoginToken>({
    url: `${DATA_API_PREFIX}/refreshToken`,
    method: 'post',
    data: {
      refreshToken,
    },
  })
}

/**
 * return custom backend error
 *
 * @param code error code
 * @param msg error message
 */
export function fetchCustomBackendError(code: string, msg: string) {
  return request({ url: '/auth/error', params: { code, msg } })
}
