<script setup lang="ts">
  import { storeToRefs } from 'pinia'
  import { computed, reactive } from 'vue'
  import { useVoiceFeedback, VoiceReportType } from '@/hooks/business/use-voice-feedback'
  import { useFormRules, useNaiveForm } from '@/hooks/common/form'
  import { $t } from '@/locales'
  import { useAuthStore } from '@/store/modules/auth'
  import { useMachineStore } from '@/store/modules/machine'

  defineOptions({
    name: 'PwdLogin',
  })

  const authStore = useAuthStore()
  const { sendVoiceFeedback } = useVoiceFeedback()
  const { deviceStatus } = storeToRefs(useMachineStore())
  const { formRef, validate } = useNaiveForm()

  interface FormModel {
    organization: string
    userName: string
    password: string
  }

  const model: FormModel = reactive({
    organization: '',
    userName: '',
    password: '',
  })

  const rules = computed<Record<keyof FormModel, App.Global.FormRule[]>>(() => {
    // inside computed to make locale reactive, if not apply i18n, you can define it without computed
    const { formRules } = useFormRules()

    return {
      organization: formRules.organization,
      userName: formRules.userName,
      password: formRules.pwd,
    }
  })
  const robotStatus = computed(() => {
    if (!!deviceStatus.value && !deviceStatus.value?.jointSensors) return -1
    if (deviceStatus.value?.jointSensors.find(item => item.errorCode !== 0)) return 1
    return 0
  })

  async function handleSubmit() {
    await validate()
    await authStore.login(model.organization, model.userName, model.password)

    sendVoiceFeedback({
      reportType: VoiceReportType.StatusCheck,
      broadcastContent:
        robotStatus.value === -1 ? '本体连接异常' : robotStatus.value === 0 ? '本体运行正常' : '电机状态异常',
    })
  }
</script>

<template>
  <div class="main-content bg-login">
    <div class="main-content-wrap flex-center">
      <div class="login-robot-bg"></div>
      <div class="w-500px lt-sm:w-290px login-card">
        <header class="flex-y-center justify-center">
          <system-logo class="text-28px text-primary text-primary-color lt-sm:text-28px" />
          <h3 class="text-26px font-500 lt-sm:text-22px ml-13px">{{ $t('system.title') }}</h3>
        </header>
        <main class="pt-42px">
          <div class="pt-8px">
            <n-form
              ref="formRef"
              :model="model"
              :rules="rules"
              size="large"
              :show-label="false"
              @keyup.enter="handleSubmit">
              <n-form-item path="organization">
                <n-input
                  v-model:value="model.organization"
                  class="font-size-huge input-box"
                  :placeholder="$t('page.login.common.organizationPlaceholder')">
                  <template #prefix>
                    <div class="login-icon font-size-20px">
                      <svg-icon icon="clarity:organization-solid" />
                    </div>
                  </template>
                </n-input>
              </n-form-item>
              <n-form-item path="userName">
                <n-input
                  v-model:value="model.userName"
                  class="font-size-huge input-box"
                  :placeholder="$t('page.login.common.userNamePlaceholder')">
                  <template #prefix>
                    <div class="login-icon">
                      <img src="@/assets/imgs/people.png" alt="" />
                    </div>
                  </template>
                </n-input>
              </n-form-item>
              <n-form-item path="password">
                <n-input
                  v-model:value="model.password"
                  type="password"
                  class="font-size-huge input-box"
                  show-password-on="click"
                  :placeholder="$t('page.login.common.passwordPlaceholder')">
                  <template #prefix>
                    <div class="login-icon">
                      <img src="@/assets/imgs/unlock.png" alt="" />
                    </div>
                  </template>
                  <template #password-invisible-icon>
                    <div>
                      <svg-icon icon="ant-design:eye-invisible-outlined" />
                    </div>
                  </template>
                  <template #password-visible-icon>
                    <div>
                      <svg-icon icon="streamline:visible" />
                    </div>
                  </template>
                </n-input>
              </n-form-item>
              <n-space vertical :size="36" class="pt-10px">
                <n-button
                  size="large"
                  class="font-size-huge login-button"
                  block
                  :bordered="false"
                  :loading="authStore.loginLoading"
                  @click="handleSubmit">
                  {{ $t('common.login') }}
                </n-button>
              </n-space>
            </n-form>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .bg-login {
    position: relative;
    background: url('@/assets/imgs/login_bg.png') no-repeat center;
    background-size: 100% 100%;

    .login-robot-bg {
      position: fixed;
      bottom: 1%;
      left: 0%;
      width: 45%;
      height: 80%;
      background: url('@/assets/imgs/robot1.png') no-repeat;
      background-position: center 65%;
      background-size: 90%;
    }
  }

  .login-card {
    padding: 24px;
    color: rgb(var(--base-text-color));
  }

  .login-icon {
    padding-right: 8px;
    color: rgb(var(--primary-color));
  }

  .input-box {
    background: transparent;
    border: solid 1px var(--text-gray-color);
    border-radius: var(--border-base-radius);
  }

  .login-button {
    color: rgb(var(--base-text-color));
    background: linear-gradient(90deg, #0070c9 0%, #01dad7 100%);

    &:hover,
    &:focus {
      color: rgb(var(--base-text-color));
    }
  }
</style>
