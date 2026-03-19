export function getLocalIcons() {
  const svgIcons = import.meta.glob('/src/assets/svg-icon/*.svg')

  const keys = Object.keys(svgIcons)
    .map(item => item.split('/').at(-1)?.replace('.svg', '') || '')
    .filter(Boolean)

  return keys
}

export function deviceStatusIcon(status: number) {
  if (status === -1) {
    return 'device-offline'
  } else if (status === 0) {
    return 'device-normal'
  } else {
    return 'device-abnormal'
  }
}
