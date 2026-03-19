export enum SetupStoreId {
  App = 'app-store',
  Theme = 'theme-store',
  Auth = 'auth-store',
  Route = 'route-store',
  Tab = 'tab-store',
  Ros = 'ros-store',
  Shapes = 'shapes-store',
  Machine = 'machine-store',
  System = 'system-store',
}

export enum RbacPermission {
  'menu.taskCenter.dataCollect' = 'menu.taskCenter.dataCollect', // 任务中心
  'menu.device' = 'menu.device', //设备状态
  'action.dataCollect.taskCenter.task.job.claim' = 'action.dataCollect.taskCenter.task.job.claim', // 采集实例任务
}

/**
 * 采集记录状态枚举
 */
export enum EpisodeStatus {
  /** 1: 准备采集 */
  Preparing = 1,

  /** 2: 采集中 */
  Collecting,

  /** 3: 采集结束中 */
  CollectingEnding,

  /** 4: 采集结束（准备预处理） */
  CollectingEnded,

  /** 5: 预处理中 */
  Preprocessing,

  /** 6：预处理失败 */
  PreprocessFailed,

  /** 7: 预处理成功 */
  PreprocessSuccess,

  /** 8：待后处理 */
  AwaitingPostprocess,

  /** 9：后处理中 */
  Postprocessing,

  /** 10：后处理失败 */
  PostprocessFailed,

  /** 11: 后处理完成（待审核） */
  PostprocessCompleted,

  /** 12：正在丢弃中 */
  Discarding,

  /** 13: 丢弃采集（前端不展示) */
  Discarded,

  /** 14: 无效 */
  Invalid,

  /** 15: 审核通过 */
  Approved,

  /** 16: 审核不通过 */
  Rejected,

  /** 17: 数据异常 */
  Anomaly,
}

export enum UploadStatus {
  /** 1: 未上传 */
  NotUploaded = 1,
  /** 2: 等待上传 */
  WaitingToUpload = 2,
  /** 3: 上传中 */
  Uploading = 3,
  /** 4: 上传成功 */
  Uploaded = 4,
  /** 5: 上传失败 */
  UploadFailed = 5,
  /** 6: 上传校验失败 */
  UploadValidationFailed = 6,
  /** 7: 上传异常 */
  UploadException = 7,
}

export enum BackendError {
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  REFRESH_TOKEN_EXPIRED = 'REFRESH_TOKEN_EXPIRED',
  USER_FORBIDDEN = 'USER_FORBIDDEN',
  COLLECTORS_LIMIT_REACHED = 'COLLECTORS_LIMIT_REACHED',
}

export enum RosTopicName {
  AgiRosJointStates = '/agiros_joint_states',
  VrStream = '/vr_stream',
  AgirosJointCommands = '/agiros_joint_commands',
  VoiceFeedback = '/voice/feedback',
  MachineDataTopic = '/machine_data_topic',
}

export enum CollectValidateStatus {
  FetchFailed = 0,
  Inprogress,
  Succeed,
  Failed,
  Timeout,
}
// 任务状态枚举值
export enum TaskStatus {
  //未发布
  NotPublished = 1,
  // 只可编辑任务备注
  //运营中
  Running = 2,
  // 不可编辑
  //已归档
  Archived = 3,
}

// 设备类型
export enum DeviceType {
  Common = 'CustomCommon',
  A1 = 'Artisan 01',
  A2 = 'Artisan 02',
  A202 = 'Artisan 0202',
  // 等同于A2
  A2001 = 'A2-01',
  // 等同于A202
  A2002 = 'A2-02',
  // 智元设备
  AgibotA2 = 'agibot-a2',
}

// 相机类型
export enum CameraConfig {
  Common = 'Common',
  '3Camera' = '3Camera',
  '4Camera' = '4Camera',
}

// 多样性配置类型
export enum VarietyConfigType {
  // 高度
  Height = 'height',
  // 视图
  View = 'view',
  Location = 'location',
  InitPosition = 'initPosition',
  TargetPosition = 'targetPosition',
}

// 开启关闭摄像头操作
export enum CameraOperation {
  Start = 'start',
  Stop = 'stop',
}

// 设备电源状态
export enum PowerChargState {
  Kundefined = 'kUndefined',
  KmanualCharging = 'kManualCharging',
  KautomaticCharging = 'kAutomaticCharging',
}

// 故障级别
export enum FaultLevel {
  // 严重错误
  Serious = 2,
  // 一般警告
  General = 0,
  // 提示
  Tip = 1,
}

// 系统能力模块
export enum SystemCapability {
  /** 数据采集 */
  Collect = 'collect',
  /** 本体信息 */
  RobotInfo = 'robotInfo',
  /** 电池状态 */
  BatteryStatus = 'batteryStatus',
  /** 电机状态 */
  MotorStatus = 'motorStatus',
  /** VR状态 */
  VRStatus = 'VRStatus',
  /** 故障信息 */
  FaultInfo = 'faultInfo',
  /** 麦克风、扬声器、语音播放 */
  Audio = 'audio',
  /** 摄像头重启、相机预览 */
  Camera = 'camera',
  /** 本体参数设置 */
  Control = 'control',
}

export enum MicrophoneState {
  /** 0：静默模式（关闭对话和唤醒） */
  Silent = 0,
  /** 1：对话模式（开启免唤醒对话） */
  Conversational = 1,
  /** 2：仅唤醒模式（关闭对话，保留唤醒） */
  WakeOnly = 2,
}

export enum SpeakerMode {
  /** 1：开启扬声器 */
  On = 1,
  /** 0：关闭扬声器 */
  Off = 2,
}
