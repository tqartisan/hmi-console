import { CameraConfig, DeviceType, EpisodeStatus, FaultLevel, RosTopicName, UploadStatus } from '@/enum'

export interface JointInfo {
  [key: string]: any
}
export const actionLevelTypeRecord: Record<Api.TaskCenter.ActionLevel, App.I18n.I18nKey> = {
  1: 'page.taskCenter.actionLevelType.easy',
  2: 'page.taskCenter.actionLevelType.normal',
  3: 'page.taskCenter.actionLevelType.hard',
}

// 采集记录状态映射
export const episodeStatusRecord: Record<string, App.I18n.I18nKey> = {
  [EpisodeStatus.Preparing]: 'page.taskCollect.episodeStatus.preparing',
  [EpisodeStatus.Collecting]: 'page.taskCollect.episodeStatus.collecting',
  [EpisodeStatus.CollectingEnding]: 'page.taskCollect.episodeStatus.collectingEnding',
  [EpisodeStatus.CollectingEnded]: 'page.taskCollect.episodeStatus.collectingEnded',
  [EpisodeStatus.Preprocessing]: 'page.taskCollect.episodeStatus.preprocessing',
  [EpisodeStatus.PreprocessFailed]: 'page.taskCollect.episodeStatus.preprocessFailed',
  [EpisodeStatus.PreprocessSuccess]: 'page.taskCollect.episodeStatus.preprocessSuccess',
  [EpisodeStatus.AwaitingPostprocess]: 'page.taskCollect.episodeStatus.awaitingPostprocess',
  [EpisodeStatus.Postprocessing]: 'page.taskCollect.episodeStatus.postprocessing',
  [EpisodeStatus.PostprocessFailed]: 'page.taskCollect.episodeStatus.postprocessFailed',
  [EpisodeStatus.PostprocessCompleted]: 'page.taskCollect.episodeStatus.postprocessCompleted',
  [EpisodeStatus.Discarding]: 'page.taskCollect.episodeStatus.discarding',
  [EpisodeStatus.Discarded]: 'page.taskCollect.episodeStatus.discarded',
  [EpisodeStatus.Invalid]: 'page.taskCollect.episodeStatus.invalid',
  [EpisodeStatus.Approved]: 'page.taskCollect.episodeStatus.approved',
  [EpisodeStatus.Rejected]: 'page.taskCollect.episodeStatus.rejected',
  [EpisodeStatus.Anomaly]: 'page.taskCollect.episodeStatus.anomaly',
}

// 上传状态映射
export const uploadStatusRecord: Record<string, App.I18n.I18nKey> = {
  [UploadStatus.NotUploaded]: 'page.taskCollect.uploadStatus.notUploaded',
  [UploadStatus.WaitingToUpload]: 'page.taskCollect.uploadStatus.waitingToUpload',
  [UploadStatus.Uploading]: 'page.taskCollect.uploadStatus.uploading',
  [UploadStatus.Uploaded]: 'page.taskCollect.uploadStatus.uploaded',
  [UploadStatus.UploadFailed]: 'page.taskCollect.uploadStatus.uploadFailed',
  [UploadStatus.UploadValidationFailed]: 'page.taskCollect.uploadStatus.uploadValidationFailed',
  [UploadStatus.UploadException]: 'page.taskCollect.uploadStatus.uploadException',
}

// ROS 需订阅的主题
export const rosTopics: Api.Ros.RosTopic[] = [
  {
    topic: RosTopicName.AgiRosJointStates,
    type: 'bot_custom_interface/msg/AGIRosJointState',
    throttle_rate: 5000,
  },
  {
    topic: RosTopicName.VrStream,
    type: 'genie_msgs/msg/VRData',
    throttle_rate: 5000,
  },
  {
    topic: RosTopicName.MachineDataTopic,
    type: 'std_msgs/msg/String',
    throttle_rate: 5000,
  },
]

// 本体图形中关节与ROS关节的映射目前改为直接使用urdf不维护配置信息了
export const robotJointsToRos = {
  [DeviceType.A1]: [
    {
      key: 'left1',
      value: 'joint61',
      label: '左手-1',
      isPointLine: true,
      style: {
        top: '14%',
        left: '70%',
      },
    },
    {
      key: 'left2',
      value: 'joint62',
      label: '左手-2',
      isPointLine: true,
      style: {
        top: '17%',
        left: '80%',
      },
    },
    {
      key: 'left3',
      value: 'joint63',
      label: '左手-3',
      isPointLine: true,
      style: {
        top: '28%',
        left: '78%',
      },
    },
    {
      key: 'left4',
      value: 'joint64',
      label: '左手-4',
      isPointLine: true,
      style: {
        top: '34%',
        left: '77%',
      },
    },
    {
      key: 'left5',
      value: 'joint65',
      label: '左手-5',
      isPointLine: true,
      style: {
        top: '42%',
        left: '77%',
      },
    },
    {
      key: 'left6',
      value: 'joint66',
      label: '左手-6',
      isPointLine: true,
      style: {
        top: '46%',
        left: '77%',
      },
    },
    {
      key: 'left7',
      value: 'joint67',
      label: '左手-7',
      isPointLine: true,
      style: {
        top: '53%',
        left: '75%',
      },
    },
    {
      key: 'left8',
      value: 'joint68',
      label: '左手-8',
      isPointLine: true,
      style: {
        top: '57%',
        left: '75%',
      },
    },
    {
      key: 'mid1',
      value: 'joint31',
      label: '中-1',
      style: {
        top: '8%',
        left: '47%',
      },
    },
    {
      key: 'mid2',
      value: 'joint32',
      label: '中-2',
      style: {
        top: '15%',
        left: '47%',
      },
    },
    {
      key: 'mid3',
      value: 'joint33',
      label: '中-3',
      style: {
        top: '25%',
        left: '47%',
      },
    },
    {
      key: 'mid4',
      value: 'joint34',
      label: '中-4',
      style: {
        top: '35%',
        left: '47%',
      },
    },
    {
      key: 'mid5',
      value: 'joint35',
      label: '中-5',
      style: {
        top: '47%',
        left: '47%',
      },
    },
    {
      key: 'mid6',
      value: 'joint36',
      label: '中-6',
      style: {
        top: '67%',
        left: '47%',
      },
    },
    {
      key: '',
      value: '',
      label: 'AGV底盘',
      style: {
        top: '80%',
        left: '47%',
        'mix-blend-mode': 'difference',
      },
    },
    {
      key: 'right1',
      value: 'joint51',
      label: '右手-1',
      isPointLine: true,
      style: {
        top: '14%',
        right: '72%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right2',
      value: 'joint52',
      label: '右手-2',
      isPointLine: true,
      style: {
        top: '17%',
        right: '82%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right3',
      value: 'joint53',
      label: '右手-3',
      isPointLine: true,
      style: {
        top: '28%',
        right: '80%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right4',
      value: 'joint54',
      label: '右手-4',
      isPointLine: true,
      style: {
        top: '34%',
        right: '79%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right5',
      value: 'joint55',
      label: '右手-5',
      isPointLine: true,
      style: {
        top: '42%',
        right: '79%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right6',
      value: 'joint56',
      label: '右手-6',
      isPointLine: true,
      style: {
        top: '46%',
        right: '79%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right7',
      value: 'joint57',
      label: '右手-7',
      isPointLine: true,
      style: {
        top: '53%',
        right: '77%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right8',
      value: 'joint58',
      label: '右手-8',
      isPointLine: true,
      style: {
        top: '57%',
        right: '77%',
        'flex-direction': 'row-reverse',
      },
    },
  ],
  [DeviceType.A2]: [
    {
      key: 'left1',
      value: 'joint61',
      label: '左手-1',
      isPointLine: true,
      style: {
        top: '19%',
        left: '70%',
      },
    },
    {
      key: 'left2',
      value: 'joint62',
      label: '左手-2',
      isPointLine: true,
      style: {
        top: '23%',
        left: '81%',
      },
    },
    {
      key: 'left3',
      value: 'joint63',
      label: '左手-3',
      isPointLine: true,
      style: {
        top: '30%',
        left: '80%',
      },
    },
    {
      key: 'left4',
      value: 'joint64',
      label: '左手-4',
      isPointLine: true,
      style: {
        top: '41%',
        left: '79%',
      },
    },
    {
      key: 'left5',
      value: 'joint65',
      label: '左手-5',
      isPointLine: true,
      style: {
        top: '48%',
        left: '78%',
      },
    },
    {
      key: 'left6',
      value: 'joint66',
      label: '左手-6',
      isPointLine: true,
      style: {
        top: '55%',
        left: '78%',
      },
    },
    {
      key: 'left7',
      value: 'joint67',
      label: '左手-7',
      isPointLine: true,
      style: {
        top: '60%',
        left: '76%',
      },
    },
    {
      key: 'right1',
      value: 'joint51',
      label: '右手-1',
      isPointLine: true,
      style: {
        top: '19%',
        right: '68%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right2',
      value: 'joint52',
      label: '右手-2',
      isPointLine: true,
      style: {
        top: '23%',
        right: '79%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right3',
      value: 'joint53',
      label: '右手-3',
      isPointLine: true,
      style: {
        top: '30%',
        right: '78%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right4',
      value: 'joint54',
      label: '右手-4',
      isPointLine: true,
      style: {
        top: '41%',
        right: '77%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right5',
      value: 'joint55',
      label: '右手-5',
      isPointLine: true,
      style: {
        top: '48%',
        right: '76%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right6',
      value: 'joint56',
      label: '右手-6',
      isPointLine: true,
      style: {
        top: '55%',
        right: '76%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'right7',
      value: 'joint57',
      label: '右手-7',
      isPointLine: true,
      style: {
        top: '60%',
        right: '74%',
        'flex-direction': 'row-reverse',
      },
    },
    {
      key: 'mid1',
      value: 'joint31',
      label: '中-1',
      style: {
        top: '8%',
        left: '49%',
      },
    },
    {
      key: 'mid2',
      value: 'joint32',
      label: '中-2',
      style: {
        top: '15%',
        left: '49%',
      },
    },
    {
      key: 'mid3',
      value: 'joint33',
      label: '中-3',
      style: {
        top: '25%',
        left: '49%',
      },
    },
    {
      key: 'mid4',
      value: 'joint34',
      label: '中-4',
      style: {
        top: '45%',
        left: '49%',
      },
    },
  ],
}

// 不同设备不同摄像头值
export const cameraOptionsRecord = {
  [DeviceType.Common]: [
    {
      style: {
        height: '55%',
      },
      value: [
        {
          label: 'page.taskJob.cameraHeader',
          value: 'd455_1',
          isHead: true,
          isDraw: true,
        },
      ],
    },
    {
      style: {
        height: '45%',
        'padding-top': '16px',
      },
      value: [
        {
          label: 'page.taskJob.cameraLeftHand',
          value: 'd405_1',
          isHead: false,
        },
        {
          label: 'page.taskJob.cameraRightHand',
          value: 'd405_2',
          isHead: false,
        },
      ],
    },
  ],
  [DeviceType.A1]: [
    {
      style: {
        height: '55%',
      },
      value: [
        {
          label: 'page.taskJob.cameraHeader',
          value: 'd455_1',
          isHead: true,
          isDraw: true,
        },
        {
          label: 'page.taskJob.cameraChest',
          value: 'd455_2',
          isHead: true,
        },
      ],
    },
    {
      style: {
        height: '45%',
        'padding-top': '16px',
      },
      value: [
        {
          label: 'page.taskJob.cameraLeftHand',
          value: 'd405_1',
          isHead: false,
        },
        {
          label: 'page.taskJob.cameraRightHand',
          value: 'd405_2',
          isHead: false,
        },
      ],
    },
  ],
}

// 不同设备不同摄像头值
export const cameraPreviewOptions = {
  [CameraConfig.Common]: [
    {
      style: {
        height: '55%',
      },
      value: [
        {
          label: 'page.taskJob.cameraHeader',
          value: 'head',
          isHead: true,
          isDraw: true,
        },
      ],
    },
    {
      style: {
        height: '45%',
        'padding-top': '16px',
      },
      value: [
        {
          label: 'page.taskJob.cameraLeftHand',
          value: 'hand_left',
          isHead: false,
        },
        {
          label: 'page.taskJob.cameraRightHand',
          value: 'hand_right',
          isHead: false,
        },
      ],
    },
  ],
  [CameraConfig['3Camera']]: [
    {
      style: {
        height: '55%',
      },
      value: [
        {
          label: 'page.taskJob.cameraHeader',
          value: 'head',
          isHead: true,
          isDraw: true,
        },
      ],
    },
    {
      style: {
        height: '45%',
        'padding-top': '16px',
      },
      value: [
        {
          label: 'page.taskJob.cameraLeftHand',
          value: 'hand_left',
          isHead: false,
        },
        {
          label: 'page.taskJob.cameraRightHand',
          value: 'hand_right',
          isHead: false,
        },
      ],
    },
  ],
  [CameraConfig['4Camera']]: [
    {
      style: {
        height: '55%',
      },
      value: [
        {
          label: 'page.taskJob.cameraHeader',
          value: 'head',
          isHead: true,
          isDraw: true,
        },
        {
          label: 'page.taskJob.cameraChest',
          value: 'thorax',
          isHead: true,
        },
      ],
    },
    {
      style: {
        height: '45%',
        'padding-top': '16px',
      },
      value: [
        {
          label: 'page.taskJob.cameraLeftHand',
          value: 'hand_left',
          isHead: false,
        },
        {
          label: 'page.taskJob.cameraRightHand',
          value: 'hand_right',
          isHead: false,
        },
      ],
    },
  ],
}

// 不同设备不同操作关节应用于参数设置
export const deviceJoints = {
  [DeviceType.Common]: [
    {
      label: 'page.operate.headPitch',
      value: 'joint31',
      index: 0,
      // 是否角度
      isAngle: true,
      unit: '°',
      attrs: {
        min: -25,
        max: 18,
      },
    },
    {
      label: 'page.operate.headRotation',
      value: 'joint32',
      index: 1,
      isAngle: true,
      unit: '°',
      attrs: {
        min: -50,
        max: 50,
      },
    },
    {
      label: 'page.operate.waistPitch',
      value: 'joint33',
      index: 2,
      isAngle: true,
      unit: '°',
      attrs: {
        min: -79,
        max: 0,
      },
    },
    {
      label: 'page.operate.height',
      value: 'joint34',
      index: 3,
      unit: 'mm',
      attrs: {
        min: 0,
        max: 199,
      },
    },
  ],
  [DeviceType.A2002]: [
    {
      label: 'page.operate.headPitch',
      value: 'joint31',
      index: 0,
      // 是否角度
      isAngle: true,
      unit: '°',
      attrs: {
        min: -10,
        max: 15,
      },
    },
    {
      label: 'page.operate.headRotation',
      value: 'joint32',
      index: 1,
      isAngle: true,
      unit: '°',
      attrs: {
        min: -40,
        max: 40,
      },
    },
    {
      label: 'page.operate.waistPitch',
      value: 'joint33',
      index: 2,
      isAngle: true,
      unit: '°',
      attrs: {
        min: -79,
        max: 0,
      },
    },
    {
      label: 'page.operate.height',
      value: 'joint34',
      index: 3,
      unit: 'mm',
      attrs: {
        min: 0,
        max: 400,
      },
      format: (value: number) => {
        return -value / 1000
      },
    },
  ],
}

export const i18nMap: Record<string, string> = {
  'timeout of 30000ms exceeded': '后台接口调用超时！',
  'the user does not exist': '用户不存在',
  'Failed to add user': '添加用户失败',
  'Get init score failed, error: %w': '初始化分数失败: %w',
  'Please sign out first': '请先退出登录',
  'The application does not allow to sign up new account': '该应用不允许注册新用户',
  'Challenge method should be S256': 'Challenge方法应该为S256',
  'DeviceCode Invalid': 'DeviceCode 无效',
  'Failed to create user, user information is invalid: %s': '创建用户失败，用户信息无效: %s',
  'Failed to login in: %s': '登录失败: %s',
  'Invalid token': '无效token',
  'State expected: %s, but got: %s': '期望状态为: %s, 实际状态为: %s',
  'The account for provider: %s and username: %s (%s) does not exist and is not allowed to sign up as new account via %s, please use another way to sign up':
    '提供商账户: %s 与用户名: %s (%s) 不存在且 不允许通过 %s 注册新账户, 请使用其他方式注册',
  'The account for provider: %s and username: %s (%s) does not exist and is not allowed to sign up as new account, please contact your IT support':
    '提供商账户: %s 与用户名: %s (%s) 不存在且 不允许注册新账户, 请联系IT支持',
  'The account for provider: %s and username: %s (%s) is already linked to another account: %s (%s)':
    '提供商账户: %s与用户名: %s (%s)已经与其他账户绑定: %s (%s)',
  'The application: %s does not exist': '应用%s不存在',
  'The application: %s has disabled users to signin': '应用: %s 禁止用户登录',
  'The group: %s does not exist': '组: %s不存在',
  'The login method: login with LDAP is not enabled for the application': '该应用禁止采用LDAP登录方式',
  'The login method: login with SMS is not enabled for the application': '该应用禁止采用短信登录方式',
  'The login method: login with email is not enabled for the application': '该应用禁止采用邮箱登录方式',
  'The login method: login with face is not enabled for the application': '该应用禁止采用人脸登录',
  'The login method: login with password is not enabled for the application': '该应用禁止采用密码登录方式',
  'The organization: %s does not exist': '组织: %s 不存在',
  'The organization: %s has disabled users to signin': '组织: %s 禁止用户登录',
  'The plan: %s does not exist': '计划: %s不存在',
  'The pricing: %s does not exist': '定价: %s不存在',
  'The pricing: %s does not have plan: %s': '定价: %s没有计划: %s',
  'The provider: %s does not exist': '提供商: %s 不存在',
  'The provider: %s is not enabled for the application': '该应用的提供商: %s未被启用',
  'Unauthorized operation': '未授权的操作',
  'Unknown authentication type (not password or provider), form = %s': '未知的认证类型（非密码或第三方提供商）：%s',
  "User's tag: %s is not listed in the application's tags": '用户的标签: %s不在该应用的标签列表中',
  'UserCode Expired': '用户代码已过期',
  'UserCode Invalid': '用户代码无效',
  'paid-user %s does not have active or pending subscription and the application: %s does not have default pricing':
    'paid-user %s 没有激活或正在等待订阅并且应用: %s 没有默认值',
  'the application for user %s is not found': '未找到用户 %s 的应用程序',
  'the organization: %s is not found': '组织: %s 不存在',
  'Service %s and %s do not match': '服务%s与%s不匹配',
  '%s does not meet the CIDR format requirements: %s': '%s 不符合 CIDR 的格式要求: %s',
  'Affiliation cannot be blank': '工作单位不可为空',
  'CIDR for IP: %s should not be empty': 'IP 的 CIDR 格式：%s 不能为空',
  "Default code does not match the code's matching rules": '邀请码默认值和邀请码规则不匹配',
  'DisplayName cannot be blank': '显示名称不可为空',
  'DisplayName is not valid real name': '显示名称必须是真实姓名',
  'Email already exists': '该邮箱已存在',
  'Email cannot be empty': '邮箱不可为空',
  'Email is invalid': '无效邮箱',
  'Empty username.': '用户名不可为空',
  'Face data does not exist, cannot log in': '未录入人脸数据，无法登录',
  'Face data mismatch': '人脸不匹配',
  'Failed to parse client IP: %s': '无法解析客户端 IP 地址: %s',
  'FirstName cannot be blank': '名不可以为空',
  'Invitation code cannot be blank': '邀请码不能为空',
  'Invitation code exhausted': '邀请码使用次数已耗尽',
  'Invitation code is invalid': '邀请码无效',
  'Invitation code suspended': '邀请码已被禁止使用',
  'LDAP user name or password incorrect': 'LDAP密码错误',
  'LastName cannot be blank': '姓不可以为空',
  'Multiple accounts with same uid, please check your ldap server': '多个帐户具有相同的uid，请检查您的 LDAP 服务器',
  'Organization does not exist': '组织不存在',
  'Password cannot be empty': '密码不能为空',
  'Phone already exists': '该手机号已存在',
  'Phone cannot be empty': '手机号不可为空',
  'Phone number is invalid': '无效手机号',
  'Please register using the email corresponding to the invitation code': '请使用邀请码关联的邮箱注册',
  'Please register using the phone  corresponding to the invitation code': '请使用邀请码关联的手机号注册',
  'Please register using the username corresponding to the invitation code': '请使用邀请码关联的用户名注册',
  'Session outdated, please login again': '会话已过期，请重新登录',
  'The invitation code has already been used': '邀请码已被使用',
  'The password must contain at least one special character': '密码必须包含至少一个特殊字符',
  'The password must contain at least one uppercase letter, one lowercase letter and one digit':
    '密码必须包含至少一个大写字母、一个小写字母和一个数字',
  'The password must have at least 6 characters': '密码必须至少包含6个字符',
  'The password must have at least 8 characters': '密码必须至少包含8个字符',
  'The password must not contain any repeated characters': '密码不能包含任何重复字符',
  'The user has been deleted and cannot be used to sign in, please contact the administrator':
    '该用户已被删除, 无法用于登录, 请联系管理员',
  'The user is forbidden to sign in, please contact the administrator': '该用户被禁止登录，请联系管理员',
  "The user: %s doesn't exist in LDAP server": '用户: %s 在LDAP服务器中未找到',
  'The username may only contain alphanumeric characters, underlines or hyphens, cannot have consecutive hyphens or underlines, and cannot begin or end with a hyphen or underline.':
    '用户名只能包含字母数字字符、下划线或连字符，不能有连续的连字符或下划线，也不能以连字符或下划线开头或结尾',
  'The value \\"%s\\" for account field \\"%s\\" doesn\'t match the account item regex':
    '值 \\"%s\\"在账户信息字段\\"%s\\" 中与应用的账户项正则表达式不匹配',
  'The value \\"%s\\" for signup field \\"%s\\" doesn\'t match the signup item regex of the application \\"%s\\"':
    '值\\"%s\\"在注册字段\\"%s\\"中与应用\\"%s\\"的注册项正则表达式不匹配',
  'Username already exists': '用户名已存在',
  'Username cannot be an email address': '用户名不可以是邮箱地址',
  'Username cannot contain white spaces': '用户名禁止包含空格',
  'Username cannot start with a digit': '用户名禁止使用数字开头',
  'Username is too long (maximum is 255 characters).': '用户名过长（最大允许长度为255个字符）',
  'Username must have at least 2 characters': '用户名至少要有2个字符',
  'Username supports email format. Also The username may only contain alphanumeric characters, underlines or hyphens, cannot have consecutive hyphens or underlines, and cannot begin or end with a hyphen or underline. Also pay attention to the email format.':
    '用户名支持电子邮件格式。此外，用户名只能包含字母数字字符、下划线或连字符，不能包含连续的连字符或下划线，也不能以连字符或下划线开头或结尾。同时请注意电子邮件格式。',
  'You have entered the wrong password or code too many times, please wait for %d minutes and try again':
    '密码错误次数已达上限，请在 %d 分后重试',
  'Your IP address: %s has been banned according to the configuration of: ': '您的IP地址：%s 根据以下配置已被禁止： ',
  'Your password has expired. Please reset your password by clicking \\"Forgot password\\"':
    '您的密码已过期。请点击 \\"忘记密码\\" 以重置密码',
  'Your region is not allow to signup by phone': '所在地区不支持手机号注册',
  'password or code is incorrect': '密码错误',
  'password or code is incorrect, you have %s remaining chances': '密码错误，您还有 %s 次尝试的机会',
}

export const faultLevelRecord: Record<number, App.I18n.I18nKey> = {
  [FaultLevel.General]: 'page.operate.faultLevel.general',
  [FaultLevel.Serious]: 'page.operate.faultLevel.serious',
  [FaultLevel.Tip]: 'page.operate.faultLevel.tip',
}

// 功能权限
export const functionPermissions = {
  hmi: {
    // 设备状态
    deviceStatus: {
      // VR设备
      vrDevice: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
      // 本体状态
      bodyStatus: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
      // 电池
      battery: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
    },
    // 运维管理
    maintenanceManagement: {
      // 系统设置
      systemSettings: [
        DeviceType.A1,
        DeviceType.A2,
        DeviceType.A202,
        DeviceType.A2001,
        DeviceType.A2002,
        DeviceType.AgibotA2,
      ],
      // 参数设置
      parameterSettings: [DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
      // 服务设置
      serviceSettings: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
      // 故障显示
      faultDisplay: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
    },
    //  数据采集
    dataCollection: {
      //  摄像头显示
      cameraDisplay: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
    },
    // 语音播报
    voice: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
    rosbridge: [DeviceType.A1, DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
  },
  // 数采平台
  dataManager: {
    // 多样性配置
    diversitySettings: [DeviceType.A2, DeviceType.A202, DeviceType.A2001, DeviceType.A2002],
  },
}

// 设备高度信息
export const deviceBaseInfo = {
  [DeviceType.Common]: {
    allHeight: 1700,
    upHeight: 654,
  },
  [DeviceType.A2002]: {
    allHeight: 1626,
    upHeight: 602,
  },
}
