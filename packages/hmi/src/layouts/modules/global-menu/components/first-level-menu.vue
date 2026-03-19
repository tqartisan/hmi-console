<script setup lang="ts">
  import { transformColorWithOpacity } from '@sa/color'
  import { SimpleScrollbar } from '@sa/materials'
  import { createReusableTemplate } from '@vueuse/core'
  import { computed } from 'vue'

  defineOptions({
    name: 'FirstLevelMenu',
  })

  const props = defineProps<Props>()

  const emit = defineEmits<Emits>()

  interface Props {
    menus: App.Global.Menu[]
    activeMenuKey?: string
    inverted?: boolean
    siderCollapse?: boolean
    darkMode?: boolean
    themeColor: string
  }

  interface Emits {
    (e: 'select', menu: App.Global.Menu): boolean
    (e: 'toggleSiderCollapse'): void
  }

  interface MixMenuItemProps {
    /** Menu item label */
    label: App.Global.Menu['label']
    /** Menu item icon */
    icon: App.Global.Menu['icon']
    /** Active menu item */
    active: boolean
    /** Mini size */
    isMini?: boolean
  }
  const [DefineMixMenuItem, MixMenuItem] = createReusableTemplate<MixMenuItemProps>()

  // Used in v-bind() in style section
  const selectedBgColor = computed(() => {
    const { darkMode, themeColor } = props

    const light = transformColorWithOpacity(themeColor, 0.1, '#ffffff')
    const dark = transformColorWithOpacity(themeColor, 0.3, '#000000')

    return darkMode ? dark : light
  })

  function handleClickMixMenu(menu: App.Global.Menu) {
    emit('select', menu)
  }

  function toggleSiderCollapse() {
    emit('toggleSiderCollapse')
  }
</script>

<template>
  <!-- define component: MixMenuItem -->
  <define-mix-menu-item v-slot="{ label, icon, active, isMini }">
    <div
      class="mx-4px mb-6px flex-col-center cursor-pointer rounded-8px bg-transparent px-4px py-8px transition-300 hover:bg-[rgb(0,0,0,0.08)]"
      :class="{
        'text-primary selected-mix-menu': active,
        'text-white:65 hover:text-white': inverted,
        '!text-white !bg-primary': active && inverted,
      }">
      <component :is="icon" :class="[isMini ? 'text-icon-small' : 'text-icon-large']" />
      <p
        class="w-full ellipsis-text text-center text-12px transition-height-300"
        :class="[isMini ? 'h-0 pt-0' : 'h-20px pt-4px']">
        {{ label }}
      </p>
    </div>
  </define-mix-menu-item>
  <!-- define component end: MixMenuItem -->

  <div class="h-full flex-col-stretch flex-1-hidden">
    <slot></slot>
    <simple-scrollbar>
      <mix-menu-item
        v-for="menu in menus"
        :key="menu.key"
        :label="menu.label"
        :icon="menu.icon"
        :active="menu.key === activeMenuKey"
        :is-mini="siderCollapse"
        @click="handleClickMixMenu(menu)" />
    </simple-scrollbar>
    <menu-toggler
      arrow-icon
      :collapsed="siderCollapse"
      :z-index="99"
      :class="{ 'text-white:88 !hover:text-white': inverted }"
      @click="toggleSiderCollapse" />
  </div>
</template>

<style scoped>
  .selected-mix-menu {
    /* stylelint-disable-next-line value-keyword-case */
    background-color: v-bind(selectedBgColor);
  }
</style>
