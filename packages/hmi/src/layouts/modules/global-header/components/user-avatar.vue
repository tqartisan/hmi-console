<script setup lang="ts">
  import type { VNode } from 'vue'
  import { computed } from 'vue'
  import { useSvgIcon } from '@/hooks/common/icon'
  import { useRouterPush } from '@/hooks/common/router'
  import { $t } from '@/locales'
  import { useAuthStore } from '@/store/modules/auth'

  defineOptions({
    name: 'UserAvatar',
  })

  const authStore = useAuthStore()
  const { routerPushByKey } = useRouterPush()
  const { SvgIconVNode } = useSvgIcon()

  type DropdownKey = 'logout'

  type DropdownOption =
    | {
        key: DropdownKey
        label: string
        icon?: () => VNode
      }
    | {
        type: 'divider'
        key: string
      }

  const options = computed(() => {
    const opts: DropdownOption[] = [
      {
        label: $t('common.logout'),
        key: 'logout',
        icon: SvgIconVNode({ icon: 'ph:sign-out', fontSize: 18 }),
      },
    ]

    return opts
  })

  function logout() {
    window.$dialog?.info({
      title: $t('common.tip'),
      content: $t('common.logoutConfirm'),
      positiveText: $t('common.confirm'),
      negativeText: $t('common.cancel'),
      onPositiveClick: () => {
        authStore.resetStore()
      },
    })
  }

  function handleDropdown(key: DropdownKey) {
    if (key === 'logout') {
      logout()
    } else {
      // If your other options are jumps from other routes, they will be directly supported here
      routerPushByKey(key)
    }
  }
</script>

<template>
  <n-dropdown v-if="authStore.isLogin" placement="bottom" trigger="click" :options="options" @select="handleDropdown">
    <div>
      <button-icon>
        <svg-icon icon="ph:user-circle" class="text-icon-huge" />
        <span class="font-size-huge">{{ authStore.userInfo.userName }}</span>
      </button-icon>
    </div>
  </n-dropdown>
</template>
