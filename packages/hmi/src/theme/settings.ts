/** Default theme settings */
export const themeSettings: App.Theme.ThemeSetting = {
  themeScheme: 'dark',
  grayscale: false,
  colourWeakness: false,
  recommendColor: false,
  themeColor: '#0070C9', //'#99a2ff', //#646cff
  otherColor: {
    info: '#2080f0',
    success: '#52c41a',
    warning: '#faad14',
    error: '#f5222d',
  },
  isInfoFollowPrimary: true,
  resetCacheStrategy: 'close',
  layout: {
    mode: 'horizontal',
    scrollMode: 'content',
    reverseHorizontalMix: false,
  },
  page: {
    animate: true,
    animateMode: 'fade-slide',
  },
  header: {
    height: 70,
    breadcrumb: {
      visible: false,
      showIcon: true,
    },
  },
  tab: {
    visible: false,
    cache: true,
    height: 44,
    mode: 'chrome',
  },
  fixedHeaderAndTab: false,
  sider: {
    inverted: false,
    width: 260,
    collapsedWidth: 64,
    mixWidth: 90,
    mixCollapsedWidth: 64,
    mixChildMenuWidth: 120,
  },
  footer: {
    visible: true,
    fixed: true,
    height: 100,
    right: true,
  },
  watermark: {
    visible: false,
    text: 'SoybeanAdmin',
  },
  tokens: {
    light: {
      colors: {
        container: 'rgb(255, 255, 255)',
        layout: 'rgb(247, 250, 252)',
        inverted: 'rgb(0, 20, 40)',
        'base-text': 'rgb(31, 31, 31)',
      },
      boxShadow: {
        header: '0 1px 2px rgb(0, 21, 41, 0.08)',
        sider: '2px 0 8px 0 rgb(29, 35, 41, 0.05)',
        tab: '0 1px 2px rgb(0, 21, 41, 0.08)',
      },
    },
    dark: {
      colors: {
        container: 'rgb(12, 12, 12)',
        layout: 'rgb(12, 12, 12)',
        'base-text': 'rgb(255, 255, 255)',
      },
    },
  },
}

/**
 * Override theme settings
 *
 * If publish new version, use `overrideThemeSettings` to override certain theme settings
 */
export const overrideThemeSettings: Partial<App.Theme.ThemeSetting> = {
  resetCacheStrategy: 'close',
  watermark: {
    visible: false,
    text: 'SoybeanAdmin',
  },
}
