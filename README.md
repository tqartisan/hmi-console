# hmi-console

数据采集项目机器人交互端 - Monorepo 架构的 Vue 3 数据平台

---

## 📋 目录

- [开发规范](#开发规范)
- [快速开始](#快速开始)

---

## 开发规范

### 如何使用 Lint

1. **全量检查**：
   ```bash
   pnpm lint
   ```

2. **自动修复风格问题**：
   ```bash
   pnpm lint:fix
   ```

3. **日常开发**：
   无需手动操作。在你执行 `git commit` 时，Husky 会自动触发 lint-staged，仅对你修改的文件进行 `eslint --fix` 和 `stylelint --fix`。如果存在无法自动修复的逻辑错误，提交将被拦截，确保代码库质量。

### Commit 提交规范

项目使用 **Commitlint** 强制执行 [Conventional Commits](https://www.conventionalcommits.org/) 规范，确保提交信息清晰、一致。

#### Commit 格式

```
<type>(<scope>): <subject>
```

- **type**（必填）：提交类型
- **scope**（必填）：影响范围
- **subject**（必填）：简短描述（5-50 字符）

#### 支持的 Type 类型

| Type       | 说明                                           |
| ---------- | ---------------------------------------------- |
| `feat`     | 新功能                                         |
| `fix`      | 修复 Bug                                       |
| `docs`     | 文档变更                                       |
| `style`    | 代码格式（不影响功能，如空格、分号等）         |
| `refactor` | 代码重构（既不是新增功能，也不是修复 Bug）     |
| `perf`     | 性能优化                                       |
| `test`     | 测试相关                                       |
| `build`    | 构建系统或外部依赖变更（如 package.json）      |
| `ci`       | CI 配置文件变更（如 .gitlab-ci.yml）           |
| `cd`       | CD 配置变更                                    |
| `revert`   | 回退提交                                       |
| `version`  | 版本发布                                       |

#### Commit 示例

```bash
# ✅ 正确示例
git commit -m "feat(screen): 添加实时数据刷新功能"
git commit -m "fix(docker): 修正 nginx 静态资源路径配置"
git commit -m "docs(readme): 更新部署文档说明"
git commit -m "perf(chart): 优化图表渲染性能"
git commit -m "refactor(utils): 重构日志工具类"

# ❌ 错误示例
git commit -m "update code"              # 缺少 type 和 scope
git commit -m "fix: bug"                # 缺少 scope
git commit -m "feat(screen) add feature" # 缺少冒号
git commit -m "feat(screen): fix"       # subject 少于 5 字符
```

#### Commit 模板

项目已配置 commit 模板，执行 `git commit` 时会自动显示规范说明：

```bash
git commit  # 查看模板提示
```

#### 自动校验

- **Pre-commit Hook**：提交前自动执行代码 lint 修复
- **Commit-msg Hook**：提交时自动校验 commit 信息格式
- 如果 commit 信息不符合规范，提交将被拒绝并显示错误提示

---

## 快速开始

### 环境要求

- **Node.js**: >= 18.x
- **pnpm**: >= 8.x
- **Docker**: >= 20.x (仅部署时需要)

### 本地开发

```bash
# 1. 安装依赖
pnpm install

# 2. 启动开发服务器（screen 模块）
pnpm -F hmi dev

# 3. 构建生产版本
pnpm -F hmi run build-only
```

---