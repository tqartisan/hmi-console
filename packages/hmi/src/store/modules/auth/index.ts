import { useLoading } from '@sa/hooks'
import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { SetupStoreId } from '@/enum'
import { useRouterPush } from '@/hooks/common/router'
import { $t } from '@/locales'
import { fetchGetUserInfo, fetchLogin, passTokenToHmiServer } from '@/service/api'
import { logger } from '@/utils/logger'
import { localStg } from '@/utils/storage'
import { useRouteStore } from '../route'
import { useTabStore } from '../tab'
import { clearAuthStorage, getToken } from './shared'

export const useAuthStore = defineStore(SetupStoreId.Auth, () => {
  const route = useRoute()
  const routeStore = useRouteStore()
  const tabStore = useTabStore()
  const { toLogin, redirectFromLogin } = useRouterPush(false)
  const { loading: loginLoading, startLoading, endLoading } = useLoading()

  const token = ref(getToken())

  const userInfo: Omit<Api.Auth.UserInfo, 'id' | 'name' | 'displayName' | 'permissions'> = reactive({
    userId: '',
    userName: '',
    roles: [],
    buttons: [],
    roleManagement: [],
  })

  /** is super role in static route */
  const isStaticSuper = computed(() => {
    const { VITE_AUTH_ROUTE_MODE, VITE_STATIC_SUPER_ROLE } = import.meta.env

    return VITE_AUTH_ROUTE_MODE === 'static' && userInfo.roles.includes(VITE_STATIC_SUPER_ROLE)
  })

  /** Is login */
  const isLogin = computed(() => Boolean(token.value))
  /** Reset token, so isLogin can catch the change */
  function resetToken() {
    token.value = ''
  }

  /** Reset auth store */
  async function resetStore() {
    const authStore = useAuthStore()

    clearAuthStorage()

    resetToken()

    authStore.$reset()

    if (!route.meta.constant) {
      await toLogin()
    }

    tabStore.cacheTabs()
    routeStore.resetStore()
  }

  /**
   * Login
   *
   * @param organization Organization
   * @param userName User name
   * @param password Password
   * @param [redirect] Whether to redirect after login. Default is `true`
   */
  async function login(organization: string, userName: string, password: string, redirect = true) {
    startLoading()

    const { data: loginToken, error } = await fetchLogin(organization, userName, password)

    if (!error) {
      logger.debug('【Auth】login succeed, start login by token', loginToken)
      const pass = await loginByToken(loginToken)

      if (pass) {
        await routeStore.initAuthRoute()

        await redirectFromLogin(redirect)

        if (routeStore.isInitAuthRoute) {
          window.$notification?.success({
            title: $t('page.login.common.loginSuccess'),
            content: $t('page.login.common.welcomeBack', { userName: userInfo.userName }),
            duration: 3000,
          })
        }
      } else {
        window.$notification?.error({ title: $t('page.login.common.loginFailed') })
      }
    } else {
      resetStore()
    }

    endLoading()
  }

  async function loginByToken(loginToken: Api.Auth.LoginToken) {
    // 1. stored in the localStorage, the later requests need it in headers
    localStg.set('token', loginToken.accessToken)
    localStg.set('refreshToken', loginToken.refreshToken)
    // pass token to hmi server
    passTokenToHmiServer()

    // 2. get user info
    const pass = await getUserInfo()

    if (pass) {
      token.value = loginToken.accessToken

      return true
    }

    return false
  }

  async function getUserInfo() {
    const { data: info, error } = await fetchGetUserInfo()

    logger.info('get user info', info)

    if (!error) {
      // update store
      const updateUserInfo = {
        userId: info.id,
        userName: info.displayName ?? info.name,
        roles: info.permissions.filter(p => p.startsWith('menu.')),
        buttons: info.permissions.filter(p => p.startsWith('action.')),
        roleManagement: info.roles || [],
      }
      Object.assign(userInfo, updateUserInfo)

      return true
    }

    return false
  }

  async function initUserInfo() {
    if (userInfo.userId) {
      return
    }
    const hasToken = getToken()

    if (hasToken) {
      logger.debug('【Auth】init user info')
      const pass = await getUserInfo()

      if (!pass) {
        resetStore()
      }
    } else {
      resetToken()
    }
  }

  return {
    token,
    userInfo,
    isStaticSuper,
    isLogin,
    loginLoading,
    resetStore,
    login,
    initUserInfo,
  }
})
