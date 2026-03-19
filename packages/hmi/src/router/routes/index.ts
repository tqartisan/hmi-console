import type { CustomRoute, ElegantConstRoute, ElegantRoute } from '@elegant-router/types'
import { layouts, views } from '../elegant/imports'
import { generatedRoutes } from '../elegant/routes'
import { transformElegantRoutesToVueRoutes } from '../elegant/transform'

/**
 * custom routes
 *
 * @link https://github.com/soybeanjs/elegant-router?tab=readme-ov-file#custom-route
 */
const customRoutes: CustomRoute[] = []

/** create routes when the auth route mode is static */
export function createStaticRoutes() {
  // const { hasCapability } = useMachineStore()
  const constantRoutes: ElegantRoute[] = []

  const authRoutes: ElegantRoute[] = []

  ;[...customRoutes, ...generatedRoutes].forEach(item => {
    // 即使没能力也仍显示设备状态菜单
    // if (
    //   item.meta?.roles?.includes('menu.device') &&
    //   !(
    //     hasCapability(SystemCapability.VRStatus) ||
    //     hasCapability(SystemCapability.MotorStatus) ||
    //     hasCapability(SystemCapability.BatteryStatus)
    //   )
    // ) {
    //   return
    // }
    if (item.meta?.constant) {
      constantRoutes.push(item)
    } else {
      authRoutes.push(item)
    }
  })

  return {
    constantRoutes,
    authRoutes,
  }
}

/**
 * Get auth vue routes
 *
 * @param routes Elegant routes
 */
export function getAuthVueRoutes(routes: ElegantConstRoute[]) {
  return transformElegantRoutesToVueRoutes(routes, layouts, views)
}
