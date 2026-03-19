<script setup lang="ts">
  import { useDialog, useLoadingBar, useMessage, useNotification } from 'naive-ui'
  import { createTextVNode, defineComponent } from 'vue'

  defineOptions({
    name: 'AppProvider',
  })

  const ContextHolder = defineComponent({
    name: 'ContextHolder',
    setup() {
      function register() {
        window.$loadingBar = useLoadingBar()
        window.$dialog = useDialog()
        window.$message = useMessage()
        window.$notification = useNotification()
      }

      register()

      return () => createTextVNode()
    },
  })
</script>

<template>
  <n-loading-bar-provider>
    <n-dialog-provider>
      <n-notification-provider>
        <n-message-provider>
          <context-holder />
          <slot></slot>
        </n-message-provider>
      </n-notification-provider>
    </n-dialog-provider>
  </n-loading-bar-provider>
</template>
