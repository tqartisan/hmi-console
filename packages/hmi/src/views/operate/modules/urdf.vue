<!-- 用于3D预览机械臂的页面，导入urdf文件，使用three.js实现3D模型 -->
<script setup lang="tsx">
  import { LoadingManager, MathUtils } from 'three'
  import * as THREE from 'three'
  // 控制器
  import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
  import { ColladaLoader } from 'three/examples/jsm/loaders/ColladaLoader.js'
  import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
  // CSS2D渲染器用于在3D场景中显示HTML元素
  import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
  //URDF模型解析
  import URDFLoader from 'urdf-loader'
  import { onMounted, onUnmounted, ref, watch } from 'vue'
  import { convertComAddress } from '@/utils/common'
  import UploadDBAccessor from '@/utils/upload-db-accessor'
  import { ZipLoader } from '@/utils/zip-loader'

  defineOptions({
    name: 'Urdf',
  })
  const props = withDefaults(defineProps<Props>(), {
    url: '',
    stlPackage: '',
    showLines: true,
    enableRotation: true, // 添加旋转功能配置，默认启用
    fileKey: '', // 存储文件标识
  })
  interface Pos {
    name: string
    position: number
  }
  interface Props {
    url?: string | null
    stlPackage?: string
    pos?: Pos[]
    // 关节信息
    jointDetails?: {
      [key: string]: {
        // 状态
        status: number
        temperature: number
      }
    }
    // 是否两边展示划线
    showLines?: boolean
    // 是否启用旋转功能
    enableRotation?: boolean
    fileKey?: string
    urdfAssetFiles?: Array<{
      objectKey: string
      relativePath: string
      url: string
    }>
  }

  const abortControllers = new Map()
  const domRef = ref<HTMLElement | null>(null)
  const urdfLoading = ref(false) // urdf加载状态

  // 创建场景->相机->渲染器->相机添加到场景中->渲染器渲染场景和相机->渲染器添加到dom中
  let robot: any = null
  let scene: THREE.Scene | null = null
  let camera: THREE.PerspectiveCamera | null = null
  let renderer: THREE.WebGLRenderer | null = null
  // CSS2D渲染器用于显示关节标签
  let labelRenderer: CSS2DRenderer | null = null
  // 轨道控制器
  let controls: OrbitControls | null = null
  let animationFrameId: number | null = null
  // 存储关节标签对象
  const jointLabels = new Map<string, CSS2DObject>()
  // 存储连接线对象
  const jointLines = new Map<string, THREE.Line>()
  // 存储事件监听器
  const eventListeners = new Map<
    string,
    Array<{ element: HTMLElement; event: string; handler: (...args: any[]) => void }>
  >()
  // 加载 ZIP 文件，替换为你的 ZIP 文件路径
  const zipLoader = new ZipLoader()
  let saveData: any = null

  watch(
    () => props.pos,
    () => {
      refreshPosition()
    }
  )
  // 监听关节状态变化
  watch(
    () => props.jointDetails,
    () => {
      updateJointLabels()
    },
    { deep: true } // 深度监听对象变化
  )
  watch(
    () => props.url,
    () => {
      initRobot(props.url)
    }
  )
  // 监听旋转功能配置变化
  watch(
    () => props.enableRotation,
    () => {
      updateRotationControl()
    }
  )

  // 取消加载的方法
  function cancelSTLLoads() {
    abortControllers.forEach(controller => controller.abort())
    abortControllers.clear()
  }

  // 更新入参pos刷新机器人姿态
  function refreshPosition() {
    if (props.pos && robot) {
      if (robot) {
        props.pos.forEach(item => {
          sliderInput(item.name, item.position)
        })
      } else {
        initRobot(props.url)
      }
    }
  }

  // 设置各个关节的角度
  function sliderInput(name: string, value: number) {
    robot.joints[name].setJointValue(MathUtils.degToRad(value))
    robot.updateMatrixWorld(true)
  }
  // 创建连接线
  function createJointLine(start: THREE.Vector3, end: THREE.Vector3): THREE.Line {
    const geometry = new THREE.BufferGeometry().setFromPoints([start, end])
    const material = new THREE.LineBasicMaterial({
      color: 0x88aacc,
      linewidth: 2,
      transparent: true,
      opacity: 0.9,
    })
    return new THREE.Line(geometry, material)
  }

  // 更新连接线
  function updateJointLine(lineName: string, startPoint: THREE.Vector3, endPoint: THREE.Vector3) {
    let line = jointLines.get(lineName)

    if (!line) {
      line = createJointLine(startPoint, endPoint)
      scene!.add(line)
      jointLines.set(lineName, line)
    } else {
      // 更新线的几何数据
      const positions = line.geometry.attributes.position as THREE.BufferAttribute
      const array = positions.array as Float32Array

      array[0] = startPoint.x
      array[1] = startPoint.y
      array[2] = startPoint.z
      array[3] = endPoint.x
      array[4] = endPoint.y
      array[5] = endPoint.z

      positions.needsUpdate = true
    }

    return line
  }

  // 更新关节标签显示
  function updateJointLabels() {
    if (!robot || !robot.joints || !props.jointDetails || Object.keys(props.jointDetails)?.length === 0) return
    // 获取所有关节并按距离原点远近排序
    const jointData: any[] = []
    const columnPositions: any[] = []
    let leftColumnPositions = [] // 左侧标签的Y坐标
    let rightColumnPositions = [] // 右侧标签的Y坐标
    const VERTICAL_SPACING = 0.02 // 垂直间距
    const LABEL_VERTICAL_SPACING = 0.22 // 标签垂直间距
    const HORIZONTAL_OFFSET = 1.0 // 标签水平偏移量
    const LABEL_EVEN_ROW_EXTRA_OFFSET = 0.1 // 偶数行额外偏移量
    const LABEL_Y_OFFSET = 0.15 // 标签Y坐标统一偏移量，让标签比statusicon位置高一些
    for (const jointName in props.jointDetails) {
      const joint = robot.joints[jointName]
      if (!joint) continue
      // 获取关节的世界位置
      const jointWorldPosition = new THREE.Vector3()
      joint.getWorldPosition(jointWorldPosition)
      // 计算距离原点的距离
      const distance = jointWorldPosition.length()
      jointWorldPosition.y += 0.6
      if (columnPositions.length > 0) {
        // 对现有位置进行排序
        const sortedPositions = [...columnPositions].sort((a, b) => a - b)

        // 检查重叠并调整位置
        for (const existingY of sortedPositions) {
          const tempDis = Math.abs(existingY - jointWorldPosition.y)
          if (tempDis < VERTICAL_SPACING) {
            // 发现重叠，决定向上还是向下调整
            if (jointWorldPosition.y >= existingY) {
              // 向下调整
              jointWorldPosition.y = existingY + VERTICAL_SPACING
            } else {
              // 向上调整
              jointWorldPosition.y = existingY - VERTICAL_SPACING
            }
          }
        }
      }
      if (jointWorldPosition.z <= 0) {
        // 左侧标签
        leftColumnPositions.push({ name: jointName, y: jointWorldPosition.y })
      } else {
        // 右侧标签
        rightColumnPositions.push({ name: jointName, y: jointWorldPosition.y })
      }
      jointData.push({
        name: jointName,
        joint,
        position: jointWorldPosition,
        distance,
      })
    }
    // 按距离原点远近排序
    jointData.sort((a, b) => a.distance - b.distance)
    leftColumnPositions = sortAndFillGapSimple(leftColumnPositions, LABEL_VERTICAL_SPACING, false)
    rightColumnPositions = sortAndFillGapSimple(rightColumnPositions, LABEL_VERTICAL_SPACING, false)

    // 遍历排序后的关节
    jointData.forEach((jointInfo, _index) => {
      const { name: jointName, joint: _joint, position: jointWorldPosition } = jointInfo
      const tempJoint = props.jointDetails?.[jointName]
      const status = tempJoint?.status
      const temperature = tempJoint?.temperature

      let label = jointLabels.get(jointName)
      let icon = jointLabels.get(`${jointName}-icon`)
      const tempColumnPositions = jointWorldPosition.z <= 0 ? leftColumnPositions : rightColumnPositions
      const tempObj = tempColumnPositions?.find(item => item.name === jointName)
      const colIndex = tempColumnPositions?.findIndex(item => item.name === jointName) ?? 0
      const zOffset = colIndex % 2 === 0 ? 0 : LABEL_EVEN_ROW_EXTRA_OFFSET

      const labelPosition = new THREE.Vector3(
        0,
        (tempObj?.y || jointWorldPosition.y) + LABEL_Y_OFFSET,
        jointWorldPosition.z <= 0 ? -HORIZONTAL_OFFSET - zOffset : HORIZONTAL_OFFSET + zOffset
      )
      // 如果标签不存在，创建新的标签
      if (!label) {
        const labelDiv = document.createElement('div')
        labelDiv.className = 'joint-label-container'

        // 创建状态图标
        const statusIcon = document.createElement('span')
        statusIcon.className = `status-icon ${status === 0 ? 'connected' : status !== -1 ? 'disconnected' : ''}`
        statusIcon.innerHTML = '●'
        // 创建文本容器
        const textSpan = document.createElement('span')
        textSpan.className = 'joint-text'
        textSpan.innerHTML = `${jointName}${!temperature && temperature !== 0 ? '' : `(${temperature}`}°C)`

        labelDiv.appendChild(textSpan)
        const mouseEnterHandler = () => {
          // 高亮图标
          if (statusIcon) {
            statusIcon.style.color = '#ffffff'
            statusIcon.style.textShadow = '0 0 4px #ffffff'
          }
          // 高亮连接线
          const line = jointLines.get(jointName)
          if (line && props.showLines) {
            ;(line.material as THREE.LineBasicMaterial).color.set(0xffffff)
            ;(line.material as THREE.LineBasicMaterial).linewidth = 3
            ;(line.material as THREE.LineBasicMaterial).needsUpdate = true
          }
        }
        const mouseLeaveHandler = () => {
          // 恢复图标
          if (statusIcon) {
            statusIcon.style.color = status === 0 ? '#0abb56' : status !== -1 ? '#f5222d' : '#666'
            statusIcon.style.textShadow = ''
          }
          // 恢复连接线
          const line = jointLines.get(jointName)
          if (line && props.showLines) {
            ;(line.material as THREE.LineBasicMaterial).color.set(0x666666)
            ;(line.material as THREE.LineBasicMaterial).linewidth = 2
            ;(line.material as THREE.LineBasicMaterial).needsUpdate = true
          }
        }
        // 添加标签悬停事件
        labelDiv.addEventListener('mouseenter', mouseEnterHandler)

        labelDiv.addEventListener('mouseleave', mouseLeaveHandler)
        // 存储监听器信息以便清理
        if (!eventListeners.has(jointName)) {
          eventListeners.set(jointName, [])
        }
        eventListeners
          .get(jointName)!
          .push(
            { element: labelDiv, event: 'mouseenter', handler: mouseEnterHandler },
            { element: labelDiv, event: 'mouseleave', handler: mouseLeaveHandler }
          )
        label = new CSS2DObject(labelDiv)
        icon = new CSS2DObject(statusIcon)
        icon.position.copy(jointWorldPosition)
        scene!.add(icon)
        jointLabels.set(`${jointName}-icon`, icon)
        label.position.copy(labelPosition)
        scene!.add(label)
        jointLabels.set(`${jointName}`, label)
      } else {
        if (icon && icon.element) {
          const statusIconElement = icon.element as HTMLElement
          // 移除旧的类
          statusIconElement.classList.remove('connected', 'disconnected')
          // 根据新状态添加相应的类
          if (status === 0) {
            statusIconElement.classList.add('connected')
          } else if (status !== -1) {
            statusIconElement.classList.add('disconnected')
          }
        }
        if (label && label.element) {
          // 更新标签文本
          ;(label.element as HTMLElement).querySelector('.joint-text')!.innerHTML = `${jointName}${
            !temperature && temperature !== 0 ? '' : `(${temperature}`
          }°C)`
        }
        label.position.copy(labelPosition)
        icon?.position.copy(jointWorldPosition)
      }
      if (props.showLines) {
        updateJointLine(jointName, jointWorldPosition, labelPosition)
      }
    })
  }

  // 初始化three.js
  function initBase() {
    // 创建场景
    scene = new THREE.Scene()

    // 设置场景在的位置
    scene.position.set(0, -0.6, 0)

    // 创建视口相机
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)

    // 修改相机视图位置
    camera.position.set(3, 1, 0)

    //camera.position.set(0, 0, 0);
    //camera.lookAt(scene.position);

    // 相机添加到场景中
    scene.add(camera)

    // antialias:开启抗锯齿  logarithmicDepthBuffer:使用对数深度缓冲器,一般在单个场景处理较大的差异
    renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true })

    // 设置渲染器尺寸
    renderer.setSize(window.innerWidth, window.innerHeight)

    // 设置渲染器颜色,背景色
    renderer.setClearColor(0x000000, 0) // 黑色背景，透明度为0
    renderer.setClearAlpha(0)
    // 初始化CSS2D渲染器
    labelRenderer = new CSS2DRenderer()
    labelRenderer.setSize(window.innerWidth, window.innerHeight)
    labelRenderer.domElement.style.position = 'absolute'
    labelRenderer.domElement.style.top = '0px'
    labelRenderer.domElement.style.pointerEvents = 'none' // 确保标签不会阻挡交互
  }

  // 添加光线
  function addLight() {
    const positions = [
      { x: 10, y: 10, z: 10 },
      { x: -10, y: 10, z: -10 },
      { x: -30, y: 10, z: 0 },
      { x: 0, y: -10, z: 0 },
    ]
    positions.forEach(pos => {
      // 设置光线即机器人的颜色
      const light = new THREE.DirectionalLight('#FFFFFF', 2.5)
      light.position.set(pos.x, pos.y, pos.z)
      //将灯光添加到场景中
      scene!.add(light)
    })
  }

  // 轨道控制器
  function initOrbitControls() {
    // 创建轨道控制器
    controls = new OrbitControls(camera!, renderer!.domElement)
    // 开启阻尼 更加真实
    controls.enableDamping = true
    // 根据配置启用或禁用旋转功能
    updateRotationControl()
  }
  // 更新旋转控制状态
  function updateRotationControl() {
    if (controls) {
      controls.enableRotate = props.enableRotation ?? true
    }
  }

  // render渲染器
  function render() {
    // 渲染器更新
    renderer!.render(scene!, camera!)
    // CSS2D渲染器更新
    labelRenderer!.render(scene!, camera!)
    // 控制器更新
    controls!.update()
    animationFrameId = requestAnimationFrame(render)
  }

  function sortAndFillGapSimple(arr: any[], minGap: number, bool = true) {
    // bool从小到大
    if (!arr || arr.length === 0) return []

    const sorted = [...arr].sort((a, b) => (bool ? a.y - b.y : b.y - a.y))
    const result = [sorted[0]]

    for (let i = 1; i < sorted.length; i++) {
      const current = sorted[i]
      const last = result[result.length - 1]

      if ((bool ? current.y - last.y : last.y - current.y) < minGap) {
        result.push({
          ...current,
          y: bool ? last.y + minGap : last.y - minGap,
        })
      } else {
        result.push(current)
      }
    }

    return result
  }

  // 添加辅助线
  function _addHelpLine() {
    //坐标轴辅助显示
    const arrowHelper = new THREE.AxesHelper(5)
    scene!.add(arrowHelper)

    const gridHelper = new THREE.GridHelper(100, 20)
    scene!.add(gridHelper)
  }

  // 初始化Robot模型
  async function initRobot(url?: string | null) {
    if (!url) {
      urdfLoading.value = false
      return
    }
    urdfLoading.value = true
    let reqUrdfPath = convertComAddress(decodeURI(url))
    const urdfUrl = reqUrdfPath.slice(0, reqUrdfPath.indexOf('?'))
    // 判断是否为zip文件
    const isZip = urdfUrl.toLowerCase().endsWith('.zip')
    const tempUrl = urdfUrl.substring(0, urdfUrl.lastIndexOf('/'))
    let folderName = tempUrl.slice(tempUrl.lastIndexOf('/') + 1)
    // 导入Robot模型
    const manager = new LoadingManager()
    const uploadDBAccessorInstance = new UploadDBAccessor({
      dbName: 'UrdfDB',
      storeName: 'urdfUploadStates',
      keyPath: 'sourceType',
    })
    const loader = new URDFLoader(manager)
    // 获取存储文件数据
    saveData = await uploadDBAccessorInstance.getState(props.fileKey)
    // 是否已经存储过
    let saveBool = false
    if (saveData && saveData.urdfUrl === urdfUrl) {
      saveBool = true
    } else {
      saveData = {
        urdfUrl,
        sourceType: props.fileKey,
        sourceData: {},
      }
    }
    if (isZip) {
      // 获取目录名及urdf临时文件地址
      folderName = urdfUrl.slice(urdfUrl.lastIndexOf('/') + 1, -4)
      if (!saveBool) {
        await zipLoader.load(reqUrdfPath)
        saveData = {
          ...saveData,
          sourceData: zipLoader.fileCache,
        }
        if (saveData.sourceType) {
          uploadDBAccessorInstance.saveState(saveData)
        }
        if (zipLoader.getFileName('.urdf')?.length) {
          reqUrdfPath = zipLoader.get(zipLoader.getFileName('.urdf')[0]).url
        }
      }
      // 将路径地址转换为相对路径
      loader.packages = props.stlPackage || folderName
    } else {
      // 将路径转为绝对路径
      // urdf文件中STL的路径为"package://意优模型00_0001_asm.SLDASM/meshes/base_link.STL"，则STL路径转换为 "http://10.56.60.99:30910/shucai/attachment/1739353458843/A2D_120s/meshes/base_link.STL"
      loader.packages = {
        [props.stlPackage || folderName]: tempUrl,
      }
    }
    if (saveBool) {
      reqUrdfPath = getBlobUrdfUrl(saveData.sourceData) || reqUrdfPath
    }
    // 覆盖默认的网格加载回调
    loader.loadMeshCb = createLoadMeshCallback({
      uploadDBAccessorInstance,
    })
    loader.load(reqUrdfPath, result => {
      robot = result
      //
      //设置ROBOT坐标z朝上
      robot.rotation.x = Math.PI / 2
      robot.rotation.x *= -1
      //设置ROBOT在坐标原点
      robot.position.x = 0
      robot.position.y = -0.3
      robot.position.z = 0
      robot.scale.set(1.3, 1.3, 1.3)

      scene!.add(robot)

      refreshPosition()
      updateJointLabels()
      urdfLoading.value = false
    })
  }

  // 初始化three.js
  initBase()
  // 添加灯光
  addLight()
  // 添加控制器
  initOrbitControls()
  // 添加辅助线和网格地板
  //addHelpLine()
  // 载入urdf，初始化Robot模型
  initRobot(props.url)

  function createLoadMeshCallback({ uploadDBAccessorInstance }: { uploadDBAccessorInstance: UploadDBAccessor }) {
    return (path: string, manager: THREE.LoadingManager, onLoad: (...args: any[]) => void) => {
      if (path.toLowerCase().endsWith('.stl')) {
        try {
          if (saveData.sourceData[path.toLowerCase()] && saveData.sourceData[path.toLowerCase()].buffer) {
            reloadMeshcb(saveData.sourceData[path.toLowerCase()].buffer, onLoad)
            return
          }
        } catch (error) {
          console.error('meshError', error)
        }
        let reqPath = path
        const controller = new AbortController()

        if (props.urdfAssetFiles?.length) {
          reqPath = props.urdfAssetFiles.find(item => item.url?.includes(reqPath))?.url || reqPath
        }
        abortControllers.set(reqPath, controller)
        fetch(reqPath, { signal: controller.signal })
          .then(res => res.arrayBuffer())
          .then(buffer => {
            saveData.sourceData[path.toLowerCase()] = {
              buffer: buffer.slice(0),
            }
            reloadMeshcb(buffer, onLoad)
            if (saveData.sourceType) {
              uploadDBAccessorInstance.saveState(saveData)
            }
            buffer = null as any
          })
          .catch(err => {
            console.error('err', err)
          })
      } else if (/\.dae$/i.test(path)) {
        const loader = new ColladaLoader(manager)
        loader.load(path, dae => onLoad(dae.scene))
      } else {
        console.warn(`URDFLoader: Could not load model at ${path}.\nNo loader available`)
      }
    }
  }

  function reloadMeshcb(buffer: ArrayBuffer, onLoad: (...args: any[]) => void) {
    const geometry = new STLLoader().parse(buffer)
    const mesh = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial())
    onLoad && onLoad(mesh)
  }

  function getBlobUrdfUrl(sourceData: any) {
    const fileNames = Object.keys(sourceData || {})
    const fileName = fileNames.find(fileName => fileName.toLowerCase().endsWith('.urdf'))
    let urdfUrl = ''
    if (fileName) {
      const blob = new Blob([sourceData[fileName].buffer])
      urdfUrl = URL.createObjectURL(blob)
    }
    return urdfUrl
  }

  // 在清理场景时添加材质和几何体的释放
  function disposeObject(object: THREE.Object3D) {
    if (object instanceof THREE.Mesh) {
      object.geometry?.dispose()
      if (Array.isArray(object.material)) {
        object.material.forEach(material => material.dispose())
      } else {
        object.material?.dispose()
      }
    } else if (object instanceof THREE.Line) {
      object.geometry?.dispose()
      if (object.material) {
        ;(object.material as THREE.Material).dispose()
      }
    } else if (object instanceof CSS2DObject) {
      // 清理标签 DOM 元素
      if (object.element && object.element.parentNode) {
        object.element.parentNode.removeChild(object.element)
      }
    }

    // 递归处理子对象
    object.children.forEach(child => disposeObject(child))
  }

  // 清理模型中的所有对象
  function clearRobot() {
    // 清理 URDFLoader 的回调函数引用
    if (robot && typeof robot.traverse === 'function') {
      robot.traverse((child: THREE.Object3D) => {
        if (child.userData?.dispose) {
          child.userData.dispose()
        }
      })
    }

    // 清除场景中的所有对象
    if (scene) {
      while (scene.children.length > 0) {
        const object = scene.children[0]
        scene.remove(object)
        disposeObject(object)
      }
    }

    // 清除渲染器
    if (renderer) {
      renderer.dispose()
      if (domRef.value) {
        domRef.value.removeChild(renderer.domElement)
      }
    }

    // 清除标签渲染器
    if (labelRenderer) {
      if (domRef.value) {
        domRef.value.removeChild(labelRenderer.domElement)
      }
    }

    // 释放其他资源
    scene = null
    camera = null
    renderer = null
    labelRenderer = null
    controls = null
    robot = null
    jointLabels.clear()
    jointLines.clear()
  }

  function onWindowResize() {
    if (!domRef.value) {
      return
    }
    // 获取元素尺寸
    const width = domRef.value.clientWidth
    const height = domRef.value.clientHeight
    // 更新相机宽高比
    camera!.aspect = width / height
    // 更新相机的投影矩阵
    camera!.updateProjectionMatrix()
    // 更新渲染器渲染的尺寸大小
    renderer!.setSize(width, height)
    labelRenderer!.setSize(width, height)
    // 设置渲染器的像素比(window.devicePixelRatio:当前设备的像素比)
    renderer!.setPixelRatio(width / height)
  }

  onMounted(() => {
    // 将渲染器添加到页面中
    //document.body.appendChild(renderer.domElement);
    if (!domRef.value) {
      return
    }
    domRef.value.appendChild(renderer!.domElement)
    domRef.value.appendChild(labelRenderer!.domElement)
    render()
    // 窗口大小处理
    window.addEventListener('resize', onWindowResize, false)
    // 初始化时调用一次
    onWindowResize()
  })

  onUnmounted(() => {
    // 移除窗口大小调整事件监听器
    window.removeEventListener('resize', onWindowResize)

    // 停止动画循环
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId)
    }
    cancelSTLLoads()
    // 清理事件监听器
    eventListeners.forEach((listeners, _jointName) => {
      listeners.forEach(({ element, event, handler }) => {
        element.removeEventListener(event, handler as EventListener)
      })
    })
    eventListeners.clear()
    clearRobot()
    // 清理保存的数据，释放内存
    if (saveData) {
      if (saveData.sourceData) {
        // 清空 sourceData 中的 buffer 属性，释放内存
        for (const key in saveData.sourceData) {
          if (saveData.sourceData[key]) {
            if (saveData.sourceData[key].buffer) {
              saveData.sourceData[key].buffer = null
            }
            if (saveData.sourceData[key].url) {
              URL.revokeObjectURL(saveData.sourceData[key].url)
            }
          }
        }
        saveData.sourceData = null
      }
      saveData = null
    }
    if (zipLoader) {
      zipLoader.clearCache?.()
    }
  })
  defineExpose({
    resize: onWindowResize,
    urdfLoading,
  })
</script>

<template>
  <div ref="domRef" class="container">
    <div v-if="urdfLoading" class="urdf-loading-overlay">
      <n-spin size="large" />
      <span class="loading-text">模型加载中...</span>
    </div>
  </div>
</template>

<style>
  .container {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .urdf-loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    background: rgb(0 0 0 / 50%);
  }

  .urdf-loading-overlay .loading-text {
    font-size: 14px;
    color: #888;
  }

  .joint-label-container {
    display: flex;
    align-items: center;
    padding: 4px 8px;
    font-family: Arial, sans-serif;
    font-size: 12px;
    color: white;
    white-space: nowrap;
    pointer-events: auto;
    user-select: none;
    background: rgb(0 0 0 / 70%);
    border-radius: 4px;
    transform: translate(-50%, -100%) translateY(-10px);
  }

  .joint-label-container:hover {
    background: rgb(0 0 0 / 90%);
    box-shadow: 0 0 8px rgb(255 255 255 / 60%);
  }

  .status-icon {
    margin-right: 6px;
    font-size: 10px;
    color: #666;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .status-icon.connected {
    color: #0abb56; /* 绿色表示连接正常 */
  }

  .status-icon.disconnected {
    color: #f5222d; /* 红色表示连接异常 */
  }
</style>
