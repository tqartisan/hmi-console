# 敏感信息扫描报告

> 扫描时间：2026-03-18
> 扫描目录：`hmi-console`

---

## 严重问题

### 1. SSH 凭证明文

**文件**: `Makefile` 第 3-4 行

```makefile
SSH_PASS ?= Test@123
SSH_HOST ?= 10.56.60.35
SSH_USER ?= root
SSH_PATH ?= ~/hmi/data-console
```

**风险**: SSH 密码以明文形式硬编码在版本控制中，任何有代码访问权限的人均可获取。

**建议**: 改为从环境变量读取，例如：
```makefile
SSH_PASS ?= $(shell echo $$SSH_PASS)
```

---

### 2. AWS/S3 访问密钥（注释中）

**文件**: `packages/hmi/src/service/api/setting.ts` 第 38-41 行

```ts
// awsAccessKeyId: 'spandata'
// awsSecretAccessKey: '7puC2BXJ2cRxA7tx7vGVRWNMWP38f3'
// bucketName: 'shucai'
// endpointUrl: 'http://10.56.237.141:9000'
```

**风险**: 即使在注释中，密钥仍存在于 Git 历史记录中，存在泄露风险。

**建议**: 立即撤销该密钥，并将注释替换为占位符，例如：
```ts
// awsAccessKeyId: '[YOUR_ACCESS_KEY_ID]'
// awsSecretAccessKey: '[YOUR_SECRET_ACCESS_KEY]'
```

---

## 中等问题

### 3. 内网 IP 地址

**文件**: `packages/hmi/.env.test` 第 2、7-8 行

```
VITE_SERVICE_BASE_URL=http://10.56.236.233:80
VITE_WEBSOCKET_URL=ws://10.56.60.35:9090
# VITE_WEBSOCKET_URL=ws://10.56.236.229:9090
# http://114.116.219.50  （公网 IP）
```

**风险**: 内网拓扑结构暴露，公网 IP 可能被用于探测。

**建议**: 将 `.env.test` 加入 `.gitignore`，改用 `.env.test.example` 作为模板提交。

---

### 4. 内网 IP（注释中）

**文件**: `packages/hmi/src/views/operate/modules/urdf.vue` 第 513 行

```
// http://10.56.60.99:30910/shucai/attachment/...
```

**风险**: 内部存储服务地址暴露。

**建议**: 删除或替换为占位符。

---

### 5. 内部域名（CI/CD 配置）

**文件**: `.gitlab-ci.yml` 第 55、81-92 行 / `Dockerfile` 第 2、32 行

```
reg.tqartisan.com       # 内部 Docker 镜像仓库
mirrors.tqartisan.com   # 内部制品镜像
git.tqartisan.com       # 内部 GitLab 服务器
```

**风险**: 内部基础设施域名暴露，可能被用于社会工程学攻击或网络探测。

**建议**: 评估是否需要保密，可考虑改用 CI/CD 变量（如 `$REGISTRY_HOST`）替代硬编码域名。

---

## 处理优先级汇总

| 优先级 | 文件 | 问题描述 | 建议操作 |
|--------|------|----------|----------|
| 立即 | `packages/hmi/src/service/api/setting.ts` | AWS Secret Key 硬编码（注释中） | 撤销密钥，替换为占位符 |
| 立即 | `Makefile` | SSH 密码明文 `Test@123` | 改为环境变量读取 |
| 尽快 | `packages/hmi/.env.test` | 内网 IP、公网 IP | 加入 `.gitignore`，改用 `.example` 模板 |
| 建议 | `urdf.vue` | 内网存储服务地址（注释） | 删除或替换为占位符 |
| 建议 | `.gitlab-ci.yml` / `Dockerfile` | 内部域名硬编码 | 改用 CI/CD 变量 |

---

## 长期改进建议

1. 使用 `.env.local`（加入 `.gitignore`）管理本地敏感配置
2. 配置 pre-commit hook（如 `gitleaks`、`detect-secrets`）防止敏感信息被提交
3. 定期使用自动化工具扫描代码库
4. 对已泄露的密钥，检查 Git 历史记录并考虑使用 `git filter-repo` 清除
