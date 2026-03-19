/** The global namespace for the app */
declare namespace App {
  /** Theme namespace */
  namespace Theme {
    type ColorPaletteNumber = import('@sa/color').ColorPaletteNumber

    /** Theme setting */
    interface ThemeSetting {
      /** Theme scheme */
      themeScheme: UnionKey.ThemeScheme
      /** grayscale mode */
      grayscale: boolean
      /** colour weakness mode */
      colourWeakness: boolean
      /** Whether to recommend color */
      recommendColor: boolean
      /** Theme color */
      themeColor: string
      /** Other color */
      otherColor: OtherColor
      /** Whether info color is followed by the primary color */
      isInfoFollowPrimary: boolean
      /** Reset cache strategy */
      resetCacheStrategy?: UnionKey.ResetCacheStrategy
      /** Layout */
      layout: {
        /** Layout mode */
        mode: UnionKey.ThemeLayoutMode
        /** Scroll mode */
        scrollMode: UnionKey.ThemeScrollMode
        /**
         * Whether to reverse the horizontal mix
         *
         * if true, the vertical child level menus in left and horizontal first level menus in top
         */
        reverseHorizontalMix?: boolean
      }
      /** Page */
      page: {
        /** Whether to show the page transition */
        animate: boolean
        /** Page animate mode */
        animateMode: UnionKey.ThemePageAnimateMode
      }
      /** Header */
      header: {
        /** Header height */
        height: number
        /** Header breadcrumb */
        breadcrumb: {
          /** Whether to show the breadcrumb */
          visible: boolean
          /** Whether to show the breadcrumb icon */
          showIcon: boolean
        }
      }
      /** Tab */
      tab: {
        /** Whether to show the tab */
        visible: boolean
        /**
         * Whether to cache the tab
         *
         * If cache, the tabs will get from the local storage when the page is refreshed
         */
        cache: boolean
        /** Tab height */
        height: number
        /** Tab mode */
        mode: UnionKey.ThemeTabMode
      }
      /** Fixed header and tab */
      fixedHeaderAndTab: boolean
      /** Sider */
      sider: {
        /** Inverted sider */
        inverted: boolean
        /** Sider width */
        width: number
        /** Collapsed sider width */
        collapsedWidth: number
        /** Sider width when the layout is 'vertical-mix' or 'horizontal-mix' */
        mixWidth: number
        /** Collapsed sider width when the layout is 'vertical-mix' or 'horizontal-mix' */
        mixCollapsedWidth: number
        /** Child menu width when the layout is 'vertical-mix' or 'horizontal-mix' */
        mixChildMenuWidth: number
      }
      /** Footer */
      footer: {
        /** Whether to show the footer */
        visible: boolean
        /** Whether fixed the footer */
        fixed: boolean
        /** Footer height */
        height: number
        /** Whether float the footer to the right when the layout is 'horizontal-mix' */
        right: boolean
      }
      /** Watermark */
      watermark?: {
        /** Whether to show the watermark */
        visible: boolean
        /** Watermark text */
        text: string
      }
      /** define some theme settings tokens, will transform to css variables */
      tokens: {
        light: ThemeSettingToken
        dark?: {
          [K in keyof ThemeSettingToken]?: Partial<ThemeSettingToken[K]>
        }
      }
    }

    interface OtherColor {
      info: string
      success: string
      warning: string
      error: string
    }

    interface ThemeColor extends OtherColor {
      primary: string
    }

    type ThemeColorKey = keyof ThemeColor

    type ThemePaletteColor = {
      [key in ThemeColorKey | `${ThemeColorKey}-${ColorPaletteNumber}`]: string
    }

    type BaseToken = Record<string, Record<string, string>>

    interface ThemeSettingTokenColor {
      /** the progress bar color, if not set, will use the primary color */
      nprogress?: string
      container: string
      layout: string
      inverted: string
      'base-text': string
    }

    interface ThemeSettingTokenBoxShadow {
      header: string
      sider: string
      tab: string
    }

    interface ThemeSettingToken {
      colors: ThemeSettingTokenColor
      boxShadow: ThemeSettingTokenBoxShadow
    }

    type ThemeTokenColor = ThemePaletteColor & ThemeSettingTokenColor

    /** Theme token CSS variables */
    interface ThemeTokenCSSVars {
      colors: ThemeTokenColor & { [key: string]: string }
      boxShadow: ThemeSettingTokenBoxShadow & { [key: string]: string }
    }
  }

  /** Global namespace */
  namespace Global {
    type VNode = import('vue').VNode
    type RouteLocationNormalizedLoaded = import('vue-router').RouteLocationNormalizedLoaded
    type RouteKey = import('@elegant-router/types').RouteKey
    type RouteMap = import('@elegant-router/types').RouteMap
    type RoutePath = import('@elegant-router/types').RoutePath
    type LastLevelRouteKey = import('@elegant-router/types').LastLevelRouteKey

    /** The global header props */
    interface HeaderProps {
      /** Whether to show the logo */
      showLogo?: boolean
      /** Whether to show the menu toggler */
      showMenuToggler?: boolean
      /** Whether to show the menu */
      showMenu?: boolean
    }

    /** The global menu */
    interface Menu {
      /**
       * The menu key
       *
       * Equal to the route key
       */
      key: string
      /** The menu label */
      label: string
      /** The menu i18n key */
      i18nKey?: I18n.I18nKey | null
      /** The route key */
      routeKey: RouteKey
      /** The route path */
      routePath: RoutePath
      /** The menu icon */
      icon?: () => VNode
      /** Whether the menu is disabled */
      disabled?: boolean
      /** The menu children */
      children?: Menu[]
    }

    type Breadcrumb = Omit<Menu, 'children'> & {
      options?: Breadcrumb[]
    }

    /** Tab route */
    type TabRoute = Pick<RouteLocationNormalizedLoaded, 'name' | 'path' | 'meta'> &
      Partial<Pick<RouteLocationNormalizedLoaded, 'fullPath' | 'query' | 'matched'>>

    /** The global tab */
    interface Tab {
      /** The tab id */
      id: string
      /** The tab label */
      label: string
      /**
       * The new tab label
       *
       * If set, the tab label will be replaced by this value
       */
      newLabel?: string
      /**
       * The old tab label
       *
       * when reset the tab label, the tab label will be replaced by this value
       */
      oldLabel?: string
      /** The tab route key */
      routeKey: LastLevelRouteKey
      /** The tab route path */
      routePath: RouteMap[LastLevelRouteKey]
      /** The tab route full path */
      fullPath: string
      /** The tab fixed index */
      fixedIndex?: number | null
      /**
       * Tab icon
       *
       * Iconify icon
       */
      icon?: string
      /**
       * Tab local icon
       *
       * Local icon
       */
      localIcon?: string
      /** I18n key */
      i18nKey?: I18n.I18nKey | null
    }

    /** Form rule */
    type FormRule = import('naive-ui').FormItemRule

    /** The global dropdown key */
    type DropdownKey = 'closeCurrent' | 'closeOther' | 'closeLeft' | 'closeRight' | 'closeAll'
  }

  /**
   * I18n namespace
   *
   * Locales type
   */
  namespace I18n {
    type RouteKey = import('@elegant-router/types').RouteKey

    type LangType = 'en-US' | 'zh-CN'

    interface LangOption {
      label: string
      key: LangType
    }

    type I18nRouteKey = Exclude<RouteKey, 'root' | 'not-found'>

    import type { BackendError } from '@enum'

    type BackendErrorKey = keyof typeof BackendError

    interface FormMsg {
      required: string
      invalid: string
    }

    interface Schema {
      system: {
        title: string
        updateTitle: string
        updateContent: string
        needConfigDataServer: string
        updateConfirm: string
        updateCancel: string
      }
      common: {
        action: string
        add: string
        addSuccess: string
        backToHome: string
        batchDelete: string
        cancel: string
        close: string
        check: string
        expandColumn: string
        columnSetting: string
        config: string
        confirm: string
        delete: string
        deleteSuccess: string
        confirmDelete: string
        edit: string
        warning: string
        error: string
        index: string
        keywordSearch: string
        login: string
        logout: string
        logoutConfirm: string
        lookForward: string
        modify: string
        modifySuccess: string
        noData: string
        operate: string
        pleaseCheckValue: string
        refresh: string
        reset: string
        search: string
        switch: string
        tip: string
        trigger: string
        update: string
        updateSuccess: string
        userCenter: string
        yesOrNo: {
          yes: string
          no: string
        }
        createTime: string
        updateTime: string
        deleteTime: string
        createBy: string
        updateBy: string
        deleteBy: string
        save: string
        tool: string
        color: string
        clearCanvas: string
        eraser: string
        size: string
        circle: string
        rectangle: string
        success: string
        placeEnter: string
        adhibition: string
        open: string
        restart: string
        alreadyOpen: string
        alreadyClose: string
        processing: string
        // 格式化
        formatting: string
        // 例如
        example: string
        // 测试连接
        testConnection: string
      }
      request: {
        logout: string
        logoutMsg: string
        logoutWithModal: string
        logoutWithModalMsg: string
        refreshToken: string
        tokenExpired: string
        rosWsDisconnected: string
        wsDisconnected: string
      }
      backendError: {
        [K in BackendErrorKey]: string
      }
      theme: {
        themeSchema: { title: string } & Record<UnionKey.ThemeScheme, string>
        grayscale: string
        colourWeakness: string
        layoutMode: { title: string; reverseHorizontalMix: string } & Record<UnionKey.ThemeLayoutMode, string>
        recommendColor: string
        recommendColorDesc: string
        themeColor: {
          title: string
          followPrimary: string
        } & Theme.ThemeColor
        scrollMode: { title: string } & Record<UnionKey.ThemeScrollMode, string>
        page: {
          animate: string
          mode: { title: string } & Record<UnionKey.ThemePageAnimateMode, string>
        }
        fixedHeaderAndTab: string
        header: {
          height: string
          breadcrumb: {
            visible: string
            showIcon: string
          }
        }
        tab: {
          visible: string
          cache: string
          height: string
          mode: { title: string } & Record<UnionKey.ThemeTabMode, string>
        }
        sider: {
          inverted: string
          width: string
          collapsedWidth: string
          mixWidth: string
          mixCollapsedWidth: string
          mixChildMenuWidth: string
        }
        footer: {
          visible: string
          fixed: string
          height: string
          right: string
        }
        watermark: {
          visible: string
          text: string
        }
        themeDrawerTitle: string
        pageFunTitle: string
        resetCacheStrategy: { title: string } & Record<UnionKey.ResetCacheStrategy, string>
        configOperation: {
          copyConfig: string
          copySuccessMsg: string
          resetConfig: string
          resetSuccessMsg: string
        }
      }
      route: Record<I18nRouteKey, string>
      page: {
        login: {
          common: {
            loginOrRegister: string
            organizationPlaceholder: string
            userNamePlaceholder: string
            phonePlaceholder: string
            codePlaceholder: string
            passwordPlaceholder: string
            confirmPasswordPlaceholder: string
            codeLogin: string
            confirm: string
            back: string
            validateSuccess: string
            loginSuccess: string
            welcomeBack: string
            loginFailed: string
            getUserInfoFailed: string
          }
          pwdLogin: {
            title: string
            rememberMe: string
            forgetPassword: string
            register: string
            otherAccountLogin: string
            otherLoginMode: string
            superAdmin: string
            admin: string
            user: string
          }
          codeLogin: {
            title: string
            getCode: string
            reGetCode: string
            sendCodeSuccess: string
            imageCodePlaceholder: string
          }
          register: {
            title: string
            agreement: string
            protocol: string
            policy: string
          }
          resetPwd: {
            title: string
          }
          bindWeChat: {
            title: string
          }
        }
        home: {
          branchDesc: string
          greeting: string
          weatherDesc: string
          projectCount: string
          todo: string
          message: string
          downloadCount: string
          registerCount: string
          schedule: string
          study: string
          work: string
          rest: string
          entertainment: string
          visitCount: string
          turnover: string
          dealCount: string
          projectNews: {
            title: string
            moreNews: string
            desc1: string
            desc2: string
            desc3: string
            desc4: string
            desc5: string
          }
          creativity: string
        }
        taskCenter: {
          title: string
          id: string
          name: string
          content: string
          taskStage: string
          taskCollectOntology: string
          taskEndKind: string
          taskRemoteControlKind: string
          taskCollectMode: string
          actionLevel: string
          actionLevelType: {
            easy: string
            normal: string
            hard: string
          }
          initialScene: string
          actionSteps: string
          duration: string
          countdown: string
          status: string
          enter: string
          view: string
          deviceTypeName: string
          collectSchemeName: string
        }
        taskJob: {
          id: string
          objects: string
          progress: string
          abnormalCount: string
          status: string
          pick: string
          collect: string
          ready: string
          inprogress: string
          pickConfirm: string
          startCollect: string
          cameraPreview: string
          exitCollect: string
          collectHistory: string
          discardCollect: string
          finishCollect: string
          submitCollect: string
          noImage: string
          collectInfo: string
          fileValidate: string
          cameraValidate: string
          validateSuccess: string
          validateFailed: string
          duration: string
          size: string
          dataType: string
          dataTypeNormal: string
          dataTypeAbnormal: string
          cameraHeader: string
          cameraLeftHand: string
          cameraRightHand: string
          cameraChest: string
          connecting: string
          drawing: string
          close: string
          varietyConfig: {
            title: string
            initPosition: string
            targetPosition: string
            height: string
            view: string
            location: string
            locationType: string
            currentHeight: string
            currentLocation: string
            allLocation: string
          }
        }
        taskCollect: {
          id: string
          uploadTime: string
          size: string
          status: string
          progress: string
          errorMark: string
          fetchFailed: string
          fetchAgain: string
          startCollectFailed: string
          episodeStatus: {
            preparing: string
            collecting: string
            collectingEnding: string
            collectingEnded: string
            preprocessing: string
            preprocessFailed: string
            preprocessSuccess: string
            awaitingPostprocess: string
            postprocessing: string
            postprocessFailed: string
            postprocessCompleted: string
            discarding: string
            discarded: string
            invalid: string
            approved: string
            rejected: string
            anomaly: string
            notfound: string
          }
          uploadStatus: {
            notUploaded: string
            waitingToUpload: string
            uploading: string
            uploaded: string
            uploadFailed: string
            uploadValidationFailed: string
            uploadException: string
            notfound: string
          }
          validateStatus: {
            inprogress: string
            failed: string
            timeout: string
          }
        }
        device: {
          vr: string
          robot: string
          status: {
            normal: string
            offline: string
            abnormal: string
          }
          power: {
            title: string
            quantity: string
            status: string
            chargingMode: string
            charging: string
            autoCharge: string
            manualCharge: string
            lowBattery: string
            normalUsing: string
          }
        }
        operate: {
          title: string
          emergencyStop: string
          robotConfig: string
          basicConfig: string
          serviceConfig: string
          height: string
          headPitch: string
          headRotation: string
          waistPitch: string
          currentValue: string
          actualHeight: string
          targetHeight: string
          completePosReset: string
          faultClear: string
          restartService: string
          robotArm: string
          originPosSetting: string
          originPosLeft: string
          originPosRight: string
          posReset: string
          inputKeyword: string
          searchLog: string
          oneClickReset: string
          manualMode: string
          editMode: string
          joint: string
          posDrawerTitle: string
          posResetTip: string
          mic: string
          volume: string
          camera: string
          hmi: string
          //本地IP配置
          localIpConfig: {
            title: string
            localIp: string
            localIpInvalid: string
            localIpPlaceholder: string
          }
          // 数据采集平台配置
          dataAcquisitionPlatformConfig: {
            title: string
            port: string
            dataAcquisitionPlatformInvalid: string
          }
          storage: {
            title: string
            accessKeyId: string
            accessKey: string
            bucket: string
            endpointUrl: string
            regionName: string
            useSsl: string
          }
          faultLevel: {
            general: string
            serious: string
            tip: string
          }
          suggest: string
          faultManagement: string
          system: {
            infoTitle: string
            version: string
            machineType: string
            snCode: string
            eeType: string
            cameraType: string
            deviceType: string
          }
        }
      }
      form: {
        required: string
        organization: FormMsg
        userName: FormMsg
        phone: FormMsg
        pwd: FormMsg
        confirmPwd: FormMsg
        code: FormMsg
        email: FormMsg
      }
      dropdown: Record<Global.DropdownKey, string>
      icon: {
        themeConfig: string
        themeSchema: string
        lang: string
        fullscreen: string
        fullscreenExit: string
        reload: string
        collapse: string
        expand: string
        pin: string
        unpin: string
      }
      datatable: {
        itemCount: string
      }
    }

    type GetI18nKey<T extends Record<string, unknown>, K extends keyof T = keyof T> = K extends string
      ? T[K] extends Record<string, unknown>
        ? `${K}.${GetI18nKey<T[K]>}`
        : K
      : never

    type I18nKey = GetI18nKey<Schema>

    type TranslateOptions<Locales extends string> = import('vue-i18n').TranslateOptions<Locales>

    interface $T {
      (key: I18nKey): string
      (key: I18nKey, plural: number, options?: TranslateOptions<LangType>): string
      (key: I18nKey, defaultMsg: string, options?: TranslateOptions<I18nKey>): string
      (key: I18nKey, list: unknown[], options?: TranslateOptions<I18nKey>): string
      (key: I18nKey, list: unknown[], plural: number): string
      (key: I18nKey, list: unknown[], defaultMsg: string): string
      (key: I18nKey, named: Record<string, unknown>, options?: TranslateOptions<LangType>): string
      (key: I18nKey, named: Record<string, unknown>, plural: number): string
      (key: I18nKey, named: Record<string, unknown>, defaultMsg: string): string
    }
  }

  /** Service namespace */
  namespace Service {
    /** Other baseURL key */
    type OtherBaseURLKey = 'demo'

    interface ServiceConfigItem {
      /** The backend service base url */
      baseURL: string
      /** The proxy pattern of the backend service base url */
      proxyPattern: string
    }

    interface OtherServiceConfigItem extends ServiceConfigItem {
      key: OtherBaseURLKey
    }

    /** The backend service config */
    interface ServiceConfig extends ServiceConfigItem {
      /** Other backend service config */
      other: OtherServiceConfigItem[]
    }

    interface SimpleServiceConfig extends Pick<ServiceConfigItem, 'baseURL'> {
      other: Record<OtherBaseURLKey, string>
    }

    /** The backend service response data */
    interface Response<T = unknown> {
      /** The backend service response code */
      code: string
      /** The backend service response message */
      message: string
      /** The backend service response reason */
      reason: string
      /** The backend service response metadata */
      metadata: T
      /** The backend service response metadata */
      data: T
    }

    /** The demo backend service response data */
    interface DemoResponse<T = unknown> {
      /** The backend service response code */
      status: string
      /** The backend service response message */
      message: string
      /** The backend service response data */
      result: T
    }
  }

  namespace Store {
    interface Shape {
      x1: number
      x2: number
      y1: number
      y2: number
      type: string
      color: string
      eraserSize?: number
      locationType?: string
      // 编号
      number?: number | string
    }
  }
  namespace MachineData {
    interface PowerInfo {
      // 充电状态
      powerState: string
      // 电量100为满值
      capacity: number
    }
  }

  namespace TaskCenter {
    interface TaskVariable {
      id?: string | number
      type: number
      name: string
      displayName: string
      values?: Array
    }
    interface TaskProgress {
      normalCollect: number
      normalCollectTotal: number
      // 异常已采集
      abnormalCollect: number
      // 异常总数
      abnormalCollectTotal: number
      normalReview: number
      normalReviewTotal: number
      // 异常已审核
      abnormalReview: number
      // 异常审核总数
      abnormalReviewTotal: number
    }

    type TagOptions = Record<string, { value: number | string; label: string; [key: string]: any }[]>

    type ActionLevel = 1 | 2 | 3
    type TaskStatus = 1 | 2 | 3

    interface Tag {
      id: number
      name: string
      sortOrder: number
      code?: string
      parentCode?: string
      isSystem?: number
      children?: Tag[]
    }

    interface ActionStep {
      /**
       * 动作描述
       */
      actionText?: string
      /**
       * 原子能力标签ID
       */
      atomicAbilityId?: number | null
      /**
       * 原子能力标签名称
       */
      atomicAbilityName?: string
      /**
       * 偏差
       */
      deviation?: number | null
      /**
       * 持续时间
       */
      duration?: number | null
      /**
       * 步骤ID
       */
      id?: number
      /**
       * 步骤序号
       */
      stepOrder?: number
      [property: string]: any
    }

    interface CommonLabel {
      id?: number
      name?: string
      [property: string]: any
    }

    interface ObjectItems {
      /**
       * 绑定ID
       */
      id?: number
      /**
       * 物品目录ID
       */
      objectCategoryId: number
      /**
       * 物品目录名称
       */
      objectCategoryName: string
      /**
       * 物品ID列表
       */
      objectItemIds?: number[]
      /**
       * 物品列表
       */
      objectItems?: App.TaskCenter.CommonLabel[]
      /**
       * 占位符
       */
      placeholder?: string
      [property: string]: any
    }

    interface Task {
      /**
       * 异常比例
       */
      abnormalRatio?: number | null
      /**
       * 动作步骤
       */
      actionSteps?: App.TaskCenter.ActionStep[]
      /**
       * 采集方式
       */
      collectMethod?: string
      /**
       * 采集模式标签ID
       */
      collectModeId?: number
      /**
       * 采集模式标签名称
       */
      collectModeName?: string
      /**
       * 采集方案标签ID
       */
      collectSchemeId?: number | null
      /**
       * 采集方案标签名称
       */
      collectSchemeName?: string
      /**
       * 倒计时秒数
       */
      countdownSeconds?: number | null
      /**
       * 描述
       */
      description?: string
      remark?: string
      /**
       * 设备类型标签ID
       */
      deviceTypeId?: number | null
      /**
       * 设备类型标签名称
       */
      deviceTypeName?: string
      /**
       * 难度
       */
      difficulty?: number | null
      /**
       * 任务ID
       */
      id?: number | null
      /**
       * 初始状态
       */
      initialState?: string | null
      /**
       * 物体绑定
       */
      objectBindings?: App.TaskCenter.ObjectItems[]
      /**
       * 计划采集数
       */
      planCollectCount?: number
      /**
       * 项目ID
       */
      projectId?: number | null
      /**
       * 项目名称
       */
      projectName?: string
      /**
       * 场景标签ID
       */
      sceneId?: number | null
      /**
       * 场景标签名称
       */
      sceneName?: string
      /**
       * 空间标签ID列表
       */
      spaceIds?: number[]
      /**
       * 空间标签列表
       */
      spaceItems?: App.TaskCenter.CommonLabel[]
      /**
       * 状态
       */
      status?: number
      /**
       * 任务编码
       */
      taskCode?: string
      /**
       * 任务用途标签ID
       */
      taskPurposeId?: number | null
      /**
       * 任务用途标签名称
       */
      taskPurposeName?: string
      /**
       * 任务类型
       */
      taskType?: number | null
      /**
       * 任务类型名称
       */
      taskTypeName?: string
      /**
       * 模版ID
       */
      templateId?: number
      /**
       * 模版标题
       */
      templateTitle?: string
      /**
       * 标题
       */
      title?: string
      mainSceneId?: number | null
      mainSceneName?: string
      normalCollectCount?: number //（常规采集数）
      abnormalCollectCount?: number //（非常规采集数）
      normalAuditCount?: number //（常规已审核数）
      abnormalAuditCount?: number //（非常规已审核数
      normalPlanCount?: number //（常规计划采集数）
      abnormalPlanCount?: number //（非常规计划采集数）
      minDuration?: number | null //（最小持续时间）
      duration?: number | null //（动作步骤总时长）
      customLabelIds?: number[] //（自定义标签ID列表）
      customLabelItems?: App.TaskCenter.CommonLabel[]
      collectors: App.TaskCenter.TaskUser[]
      auditors: App.TaskCenter.TaskUser[]
      jobCount?: number
      videoQuality?: number | null
      auditLabelItems?: App.TaskCenter.CommonLabel[]
    }

    interface TaskInfo extends Task {}

    interface TaskSearchParams {
      projectId?: number
      id?: number
      title?: string
      mainSceneId?: number
      sceneId?: number
      taskPurposeId?: number
      taskType?: number
      deviceTypeId?: number
      collectSchemeId?: number
      createTime?: string
      status?: number
      collectMethod?: string
    }

    interface TaskFormData extends Task {
      collectors?: Array<string | number>
      auditors?: Array<string | number>
    }

    interface TaskUser {
      id?: string | number
      taskId?: string | number
      userName: string
      displayName?: string
      userId: string
      enabled?: boolean
      joinedAt?: string
      collectCount?: number
      auditCount?: number
    }

    interface TaskLabel {
      /**
       * 关联时间(CST)
       */
      createdAt?: string
      /**
       * 标签编码
       */
      labelCode?: string
      /**
       * 标签ID
       */
      labelId?: number
      /**
       * 标签名称
       */
      labelName?: string
      name?: string
    }
  }

  namespace Job {
    interface JobProgress {
      normalCollect: number
      normalCollectTotal: number
      // 异常已采集
      abnormalCollect: number
      // 异常总数
      abnormalCollectTotal: number
      normalReview: number
      // 异常已审核
      abnormalReview: number
    }
    interface Job {
      id: number
      taskId: number
      name: string
      requiredMember: number
      requiredRepeat: number
      items?: App.Job.JobVariable[]
      createdAt: string
      updatedAt: string
      reviewStatus: number
      collectStatus: number
      progress: App.Job.JobProgress
      // 已领取次数
      receiveCount: number
      jobConfigs?: App.Job.JobConfigFormData[]
      collectConfigStatus: number
    }

    interface JobInfo extends Job {}

    interface JobVariable {
      type: number
      name: string
      displayName: string
      value?: string | number
      //物体名称
      valueName?: string
    }

    interface JobConfigDetails {
      // value: boolean | number
      min?: number
      max?: number
      step?: number
      list?: JobConfigDetails[]
    }

    interface JobConfigFormData {
      id?: string | number
      jobId?: string | number
      name: string
      value: string | JobConfigDetails
      isChecked: boolean
    }

    interface JobFormData {
      id?: string | number
      taskId: string | number
      requiredMember: number | null | undefined
      requiredRepeat: number | null | undefined
      collectConfigStatus: number
      items?: App.Job.JobVariable[]
      jobConfigs?: App.Job.JobConfigFormData[]
      jobs?: App.Job.JobFormData[]
    }

    interface JobSearchParams {
      jobId?: number
      value?: number
    }
  }

  namespace Material {
    interface Material {
      id: string | number | null | undefined
      // 描述内容
      content: string | null | undefined
      // 物料名称
      name: string | null | undefined
      // 文件上传地址
      image: string | null | undefined
      // 特征标签
      feature: App.TaskCenter.Tag[] | null | undefined
      // 类型
      kind: App.TaskCenter.Tag | null | undefined
      // 区域
      region: App.TaskCenter.Tag | null | undefined
      // 场景
      scene: App.TaskCenter.Tag | null | undefined
      // 标签id集合
      tags: Array<string | number> | null | undefined
      // 状态
      status?: number
    }

    interface MaterialInfo extends Material {}
    interface MaterialFormData {
      id?: string | null | undefined
      // 描述内容
      content?: string | null | undefined
      // 物料名称
      name: string | null | undefined
      // 文件上传地址
      image: string | null | undefined
      // 特征标签
      feature: Array<string | number> | null | undefined
      // 类型
      kind: string | number | null | undefined
      // 区域
      region: string | number | null | undefined
      // 场景
      scene: string | number | null | undefined
    }

    interface MaterialSearchData {
      id?: string
      // 描述内容
      content?: string
      // 物料名称
      name?: string
      // 特征标签
      feature?: Array<string | number> | null
      // 类型
      kind?: string | number
      // 区域
      region?: string | number
      // 场景
      scene?: string | number
    }
  }

  namespace Device {
    interface DeviceType {
      /**
       * 类型编码
       */
      code?: string
      /**
       * 描述
       */
      description?: string
      /**
       * 本体标签ID
       */
      deviceBodyId?: number
      /**
       * 本体标签名称
       */
      deviceBodyName?: string
      /**
       * 相机标签ID
       */
      deviceCameraId?: number
      /**
       * 相机标签名称
       */
      deviceCameraName?: string
      /**
       * 末端标签ID
       */
      deviceEndId?: number
      /**
       * 末端标签名称
       */
      deviceEndName?: string
      /**
       * 类型ID
       */
      id?: number
      /**
       * 图片URL
       */
      imageUrl?: string
      /**
       * 类型名称
       */
      name?: string
      /**
       * 状态
       */
      status?: number
      /**
       * URDF文件
       */
      urdfFile?: string
      /**
       * URDF文件夹相关信息
       */
      urdfAssetFiles?: Array<{
        objectKey: string
        relativePath: string
        url: string
      }>
    }

    interface DeviceTypeSearchParams {
      deviceBodyName?: string
      deviceEndName?: string
      deviceCameraName?: string
    }
  }

  namespace Episode {
    interface Episode {
      id?: string
      dataType?: string | number
      taskId?: string
      jobId?: string
      // 分配id
      assignmentId?: number
      // 状态
      status: number
      // 采集设备sn码
      snCode?: string
      // 数据存储路径
      path: string
      // 原始数据大小
      size: number
      // 数据时长（秒）
      duration: string
      // 场景文本
      text?: string
      // 数据审核路径
      reviewPath?: string
      // 附加信息
      extra?: string
      // 上传时间
      uploadAt: string
      // 审核员
      checker?: string
      checkerId?: string
      // 采集员
      collector?: string
      collectorId?: string
      // 错误标注
      errorMark?: string
      comment?: string
      // 采集方案id
      collectSchemeId?: number
      // 后处理算法存储路径
      algorithmPath?: string
      // 设备类型id
      deviceTypeId?: number
      // 末端类型
      eeType?: string
      // 错误码
      errorCode?: string
      // 机器类型
      type?: string
      // 任务类型
      taskType?: number
      // 上传进度
      uploadProgress?: string
      // 上传状态
      uploadStatus?: string
    }

    interface EpisodeSearchParams {
      dataType?: string | number
      checkerId?: string
      collectorId?: string
      id?: string
      taskId?: string
      jobId: string
      status?: string
    }

    interface CameraPicData {
      type: string
      camera: string
      timestamp: string
      width: string
      height: string
      data: string
    }
  }
}
