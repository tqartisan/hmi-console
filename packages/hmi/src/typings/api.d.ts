/**
 * Namespace Api
 *
 * All backend api type
 */
declare namespace Api {
  namespace Common {
    /** common params of paginating */
    interface PaginatingCommonParams {
      /** current page number */
      pageNum: number
      /** page size */
      pageSize: number
      /** total count */
      total: number
    }

    /** common params of paginating query list data */
    interface PaginatingQueryRecord<T = any> extends PaginatingCommonParams {
      results: T[]
    }

    /** common search params of table */
    type CommonSearchParams = Pick<Common.PaginatingCommonParams, 'pageNum' | 'pageSize'>

    /**
     * enable status
     *
     * - "1": enabled
     * - "2": disabled
     */
    type EnableStatus = '1' | '2'

    /** common record */
    type CommonRecord<T = any> = {
      /** record id */
      id: number
      /** record creator */
      creatorId: string
      /** record create time */
      createdAt: string
      /** record updater */
      updaterId: string
      /** record update time */
      updatedAt: string
      /** record status */
      status: EnableStatus | null
    } & T
  }

  /**
   * namespace Auth
   *
   * backend api module: "auth"
   */
  namespace Auth {
    interface LoginToken {
      accessToken: string
      refreshToken: string
      expiresIn: number
      idToken: string
      scope: string
      tokenType: string
    }
    interface UserInfo {
      userId: string
      userName: string
      buttons: string[]
      roleManagement: string[]
      // API返回字段
      id: string
      name: string
      displayName: string
      roles: string[]
      permissions: string[]
    }
  }

  /**
   * namespace Route
   *
   * backend api module: "route"
   */
  namespace Route {
    type ElegantConstRoute = import('@elegant-router/types').ElegantConstRoute

    interface MenuRoute extends ElegantConstRoute {
      id: string
    }

    interface UserRoute {
      routes: MenuRoute[]
      home: import('@elegant-router/types').LastLevelRouteKey
    }
  }

  /**
   * namespace TaskCenter
   *
   * backend api module: "taskCenter"
   */
  namespace TaskCenter {
    type CommonSearchParams = Pick<Common.PaginatingCommonParams, 'pageNum' | 'pageSize'>

    // interface ActionStep {
    //   order: number //序号
    //   desc: string //动作文本
    //   duration: number //持续时长
    //   offset: number //偏差
    //   atomic: number //原子能力
    // }

    // type ActionLevel = 1 | 2 | 3

    // interface Tag {
    //   label: string
    // }

    // interface TaskVariable {
    //   type: number
    //   name: string
    //   displayName: string
    //   value?: string
    //   valueName?: string
    // }

    // interface TaskBase {
    //   name: string //任务名称
    //   type: string //default GENIE
    //   content: string //任务备注
    //   config: string
    //   taskStage: Tag[] //任务用途
    //   taskCollectOntology: Tag[] //采集本体
    //   taskEndKind: Tag[] //末端类型
    //   taskRemoteControlKind: Tag[] //遥操类型
    //   taskCollectMode: Tag[] //采集模式
    //   jobTemplate: {
    //     actionLevel: ActionLevel //动作难度1:简单, 2:中等, 3:困难
    //     autoChangeVar: number //状态变更,每隔几秒重置状态和动作
    //     initialScene: string //场景初始状态
    //     actionSteps: ActionStep[] //动作步骤
    //     duration: number //动作总时长
    //     minDuration: number //最小时长
    //     countdown: number //倒计时
    //     abnormalRate: number //非常规比例
    //     videoQuality: number //视频质量 1:无损，2：超清，3：高清，4：流畅
    //   }
    //   taskVariable: TaskVariable[]
    //   // 采集本体名称
    //   taskCollectOntologyName: string
    //   // 末端类型名称
    //   taskEndKindName: string
    // }

    /** task */
    type Task = Common.CommonRecord<App.TaskCenter.Task>

    /** task search params */
    type TaskSearchParams = CommonType.RecordNullable<App.TaskCenter.TaskSearchParams & CommonSearchParams>

    /** task list */
    type TaskList = Common.PaginatingQueryRecord<Task>

    // interface JobConfigDetails {
    //   // value: boolean | number
    //   min?: number
    //   max?: number
    //   step?: number
    //   list?: JobConfigDetails[]
    // }
    // interface JobConfigFormData {
    //   id?: string | number
    //   jobId?: string | number
    //   name: string
    //   value: string | JobConfigDetails
    //   isChecked: boolean
    //   [key: string]: any
    // }

    // interface JobBase {
    //   id: string | number
    //   taskId: string | number //任务ID
    //   variables: TaskVariable[] //操作物品内容
    //   progress: {
    //     normalCollectTotal: number //常规总数
    //     normalCollect: number //常规已采集
    //     abnormalCollectTotal: number //非常规总数
    //     abnormalCollect: number //非常规已采集
    //   }
    //   collectStatus: number //状态
    //   jobConfigs?: JobConfigFormData[]
    //   collectConfigStatus: number
    //   requiredMember: number
    //   requiredRepeat: number
    // }

    // interface CurrentPhaseInfo {
    //   stageIndex: number
    //   combo: {
    //     name: string
    //     values?: string | number
    //   }[] // 结构升级
    //   remain: number
    //   finishedCount: number
    //   totalCount: number
    //   isAllFinished: boolean
    //   items: App.Store.Shape[]
    //   allPoints: App.Store.Shape[]
    // }
    /**
     * job collect status
     * 0 不可领，1 未领取，2 已领取
     */
    // type JobCollectStatus = 0 | 1 | 2

    /** job */
    type Job = Common.CommonRecord<App.Job.Job>

    /** job search params */
    type JobSearchParams = CommonType.RecordNullable<
      Pick<App.TaskCenter.Task, 'id'> & App.TaskCenter.JobSearchParams & CommonSearchParams
    >

    /** job list */
    type JobList = Common.PaginatingQueryRecord<Job>

    interface JobReceive {
      id: number
      jobId: number
      taskId: number
      collectorId: string
      uuid: string
      createdAt: string
      updatedAt: string
    }

    /** collect record base */
    // interface EpisodeBase {
    //   dataType: number
    //   taskId: number
    //   jobId: number
    //   collectorId: number
    //   status: number
    //   snCode: string
    //   path: string
    //   size: string
    //   duration: string
    //   text: string
    //   reviewPath: string
    //   extra: string
    //   uploadTime: string
    // }

    interface EpsiodeProgressData {
      episodeIds: Array<number>
    }

    interface EpsiodeProgressItem {
      episodeId: number
      progress: number
    }

    interface EpisodeProgressList {
      progressList: Array<Api.TaskCenter.EpsiodeProgressItem>
    }

    interface JobVariable {
      type: number
      name: string
      displayName: string
      value?: string | number
      //物体名称
      valueName?: string
    }

    interface JobFormData {
      id?: string | number
      taskId: string | number
      requiredMember: number | null | undefined
      requiredRepeat: number | null | undefined
      collectConfigStatus: number
      jobConfigs?: JobConfigFormData[]
      jobs?: {
        variables: JobVariable[]
      }[]
      variables?: JobVariable[]
    }

    /** collect record */
    type Episode = Common.CommonRecord<App.Episode.Episode>

    /** episode search params */
    type EpisodeSearchParams = CommonType.RecordNullable<App.Episode.EpisodeSearchParams & CommonSearchParams>

    /** episode list */
    type EpisodeList = Common.PaginatingQueryRecord<Episode>

    /** collect data type, 1:常规，2:非常规 */
    type CollectDataType = 1 | 2

    /** collect action, drop:丢弃 stop:停止 upload:提交上传 */
    type CollectAction = 'drop' | 'stop' | 'upload'

    /** collect start request */
    interface CollectStartReq {
      taskInfo: {
        taskId: number
        jobId: number
        text: {
          description: string
          extra: string[]
        }
        duration: number
        countdown: number
        videoQuality?: number // 视频质量 1:无损，2：超清，3：高清，4：流畅
      }
    }

    /** collect start response */
    interface CollectStartRes {
      episodeId: string
    }

    /** collect validate info response */
    interface CollectInfo {
      metaInfo: {
        status: string
        taskId: number
        jobId: number
        text: {
          description: string
          extra: string[]
        }
        fileSize: number
        duration: number
        fps: boolean
        integrity: boolean
      }
    }

    /** collect action request */
    interface CollectActionReq {
      action: CollectAction
    }

    interface CollectDevice {
      aid: string
      endEffectorType: string
      machineType: string
      // 声筒# 0：启用，1：禁用
      voiceEnable: number
      // 语音1 # 0：关闭（对话、唤醒都关闭）(语音静默模式) 1：开启（能直接免唤醒对话）(语音交互模式) 2：关闭对话不关唤醒（语音休眠模式）
      voiceInteractionStatus: number
      dataCollectionServer: {
        ip: string
        port: number
      }
      localIp: string
      storage: {
        [key: string]: any
      }
    }

    interface MediaPreview {
      wsIP: string
      wsPort: number
      wsBaseUrl: string
    }
  }

  namespace Robot {
    interface VersionInfo {
      moduleName: string
      version: string
    }

    interface RobotInfo {
      versionList: VersionInfo[] // 模块版本号
      machineType: string // 机器类型
      endEffectorType: string // 末端夹爪类型
      aid: string // 机器SN
      cameraInfo: {
        config: string
        cameraNames: string[]
      } // 相机个数位置
    }

    interface AudioStatus {
      // 扬声器# 1：启用，2：禁用
      speaker?: {
        status: number
      }
      // 麦克风 # 0：关闭（对话、唤醒都关闭）(语音静默模式) 1：开启（能直接免唤醒对话）(语音交互模式) 2：关闭对话不关唤醒（语音休眠模式）
      microphone?: {
        status: number
      }
    }

    interface CapModuleConfig {
      name: string
      readonly?: boolean
      valueType?: 'int' | 'string' | 'float'
      valueUnit?: string
      min?: number
      max?: number
      options?: string[] | number[]
    }

    interface CapModule {
      support: boolean
      config: CapModuleConfig[]
    }

    interface CapModules {
      collect?: CapModule
      robotInfo?: CapModule
      batteryStatus?: CapModule
      motorStatus?: CapModule
      VRStatus?: CapModule
      faultInfo?: CapModule
      camera?: CapModule
      audio?: CapModule
      control?: CapModule
      [key: string]: CapModule | undefined
    }

    interface Capabilities {
      agentHost: string
      agentPort: number
      robotInfo: RobotInfo
      wsPort: number
      wsBaseUrl: string
      modules: CapModules
    }

    interface JointSensor {
      jointName: string // 关节名称
      temperature: number // 机器温度
      position: number // 位置
      errorCode: number // 错误码, 0:正常
    }

    interface Battery {
      state: string // "kUndefined":"未定义", "kManualCharging": "手动充电", "kAutomaticCharging":"自动充电"
      capacity: number
    }

    interface VR {
      errorCode: number
    }

    interface DeviceStatus {
      jointSensors: JointSensor[] // 关节传感器
      battery: Battery // 电池信息
      vrDevice: VR // VR
      control: ControlParam[] //控制参数
    }

    interface FaultInfo {
      faultTitle: string // 故障标题
      updateTime: string
      faultLevel: number //故障级别 0：警告：1提示2：错误
      faultDictionaryId: number // 故障字典id
      faultCode: string // 故障编码
      createTime: string
      faultHandle: string // 故障处理建议
      faultDescription: string // 故障描述
      faultType: string // 故障类型
      faultTypeName: string // 故障类型名称
      screenDisplayTxt: string // 屏幕显示文本
      startTime: string // 故障开始时间
      id: string
    }

    interface FaultInfoList {
      faultInfo: FaultInfo[]
    }

    /** 语音播报请求参数 */
    interface VoiceFeedMessage {
      /** 类型（1：状态检查与预警， 2： 任务倒计时播报， 3：进度与状态播报， 4：任务结束播报）（必选） */
      reportType: number
      /** 通用状态标志 (1=正常/成功, 2=异常/失败) */
      statusFlag?: number
      /** 数值数据 (倒计时、持续时间、电量等) */
      numericData?: number
      /** 语音播放内容 (错误详情、完成详情、动作描述等)，通过reportType和statusFlag或numericData找不到对应语音文件时，播报该内容 */
      broadcastContent?: string
      /** 扩展字段（用于后续其他可能需要的场景） */
      extendedData?: Record<string, any>
    }

    interface ControlParam {
      name: string // 名称
      value: any // 值
    }

    interface ControlParams {
      control: ControlParam[]
    }
  }

  namespace Ros {
    interface Header {
      stamp: {
        sec: number
        nanosec: number
      }
      frame_id: string
    }

    interface AGIRosJointState {
      header: Header
      joint_names: string[]
      control_modes: number[]
      positions: number[]
      velocities: number[]
      efforts: number[]
      temperatures: number[]
      error_codes: number[]
    }

    interface VRState {
      header: Header
      status: number
    }

    interface RosTopic {
      topic: string // topic名称
      type: string // topic中msg类型
      throttle_rate: number // 消息最小间隔时间（ms）
    }

    interface MachineData {
      motorState: boolean
      mainStatus: number
      powerInfo: App.MachineData.PowerInfo
      faultInfo: Array<App.MachineData.FaultInfo>
      [key: string]: any
    }
  }

  namespace Device {
    type DeviceTypeList = Common.PaginatingQueryRecord<App.Device.DeviceType>
    type DeviceTypeSearchParams = CommonType.RecordNullable<App.Device.DeviceTypeSearchParams & CommonSearchParams>
  }

  namespace SystemInfo {
    interface DataCollectionServer {
      ip: string
      port: string
    }

    interface StorageConfig {
      awsAccessKeyId: string
      awsSecretAccessKey: string
      bucketName: string
      endpointUrl: string
      regionName: string
      useSsl: string
    }

    interface SystemConfig {
      hmiVersion: string
      dataCollectionServer: DataCollectionServer
      storage: StorageConfig
    }
  }
}
